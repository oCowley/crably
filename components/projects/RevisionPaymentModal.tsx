'use client'

import { useEffect, useState } from 'react'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { CreditCard, Lock, QrCode } from 'lucide-react'
import { db } from '@/lib/firebase'
import { authFetch } from '@/lib/api-client'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tabs } from '@/components/ui/Tabs'
import { CardPaymentForm } from '@/components/dashboard/CardPaymentForm'
import { SecurePaymentBadge } from '@/components/dashboard/SecurePaymentBadge'
import { digits, maskCep, validateCard, validateHolder, type CardFields, type FieldErrors, type HolderFields } from '@/lib/card'
import { MAX_INSTALLMENTS, REVISION_PRICE } from '@/lib/constants'
import { maskDocument, maskPhone } from '@/lib/masks'
import { formatBRL } from '@/lib/money'

export type RevisionPix = { paymentId: string; qrCodeImage: string; copiaECola: string }

interface Props {
  open: boolean
  orderId: string
  onClose: () => void
  /** PIX gerado: o QR Code abre no modal de PIX. */
  onPix: (pix: RevisionPix) => void
  /** Cartão aprovado (paid) ou em análise antifraude (pending). */
  onCardResult: (status: 'paid' | 'pending') => void
}

const EMPTY_CARD: CardFields = { number: '', holderName: '', expiry: '', ccv: '' }

/** Pagamento da revisão na tela da Crably (PIX ou cartão), sem sair do painel. */
export function RevisionPaymentModal({ open, orderId, onClose, onPix, onCardResult }: Props) {
  const { user, profile } = useAuth()
  const [method, setMethod] = useState<'pix' | 'card'>('pix')
  // uid cujo perfil já foi lido; sem usuário não há o que carregar
  const [loadedFor, setLoadedFor] = useState<string | null>(null)
  const loadingBuyer = Boolean(user) && loadedFor !== user?.uid
  const [cpf, setCpf] = useState('')
  const [holder, setHolder] = useState<HolderFields>({ postalCode: '', addressNumber: '', phone: '' })
  const [card, setCard] = useState<CardFields>(EMPTY_CARD)
  const [installments, setInstallments] = useState(1)
  const [cardErrors, setCardErrors] = useState<FieldErrors<CardFields>>({})
  const [holderErrors, setHolderErrors] = useState<FieldErrors<HolderFields>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Dados salvos no perfil (preenchidos no checkout)
  useEffect(() => {
    if (!open || !user) return
    let alive = true
    getDoc(doc(db, 'users', user.uid))
      .then((snap) => {
        if (!alive || !snap.exists()) return
        const d = snap.data()
        setCpf(maskDocument((d.cpf as string) || ''))
        setHolder({
          postalCode: maskCep((d.postalCode as string) || ''),
          addressNumber: (d.addressNumber as string) || '',
          phone: maskPhone((d.phone as string) || ''),
        })
      })
      .finally(() => alive && setLoadedFor(user.uid))
    return () => {
      alive = false
    }
  }, [open, user])

  const rawCpf = digits(cpf)
  const cpfOk = rawCpf.length === 11 || rawCpf.length === 14

  async function pay() {
    if (!user || !cpfOk) return
    setError(null)
    if (method === 'card') {
      const cErr = validateCard(card)
      const hErr = validateHolder(holder)
      setCardErrors(cErr)
      setHolderErrors(hErr)
      if (Object.keys(cErr).length || Object.keys(hErr).length) return
    }
    setLoading(true)
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          cpf: rawCpf,
          ...(method === 'card'
            ? { phone: digits(holder.phone), postalCode: digits(holder.postalCode), addressNumber: holder.addressNumber.trim() }
            : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )

      const res = await authFetch(`/api/projetos/${orderId}/revision`, {
        method: 'POST',
        body: JSON.stringify({
          method,
          buyerName: profile?.name ?? '',
          buyerCpf: rawCpf,
          ...(method === 'card' ? { card, holder, installments } : {}),
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { status?: 'paid' | 'pending'; pix?: RevisionPix; url?: string; error?: string }

      if (!res.ok) {
        setError(data.error ?? 'Não foi possível iniciar o pagamento. Tente novamente.')
        if (method === 'card') setCard((c) => ({ ...c, ccv: '' }))
        return
      }
      if (data.status) {
        setCard(EMPTY_CARD)
        onCardResult(data.status)
      } else if (data.pix) {
        onPix(data.pix)
      } else if (data.url) {
        // Plano B: checkout do Asaas (cobrança direta indisponível no momento)
        window.location.assign(data.url)
      } else {
        setError(data.error ?? 'Erro desconhecido. Tente novamente.')
      }
    } catch {
      setError('Erro de conexão. Verifique sua internet e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      dismissible={!loading}
      title="Pagar revisão"
      description={`Revisão do projeto: ${formatBRL(REVISION_PRICE)}`}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="button" onClick={pay} loading={loading} disabled={!cpfOk || loadingBuyer} iconRight={method === 'card' ? Lock : undefined}>
            {method === 'pix' ? 'Gerar PIX' : `Pagar ${formatBRL(REVISION_PRICE)}`}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Tabs<'pix' | 'card'>
          value={method}
          onChange={(m) => {
            setMethod(m)
            setError(null)
          }}
          variant="pill"
          fill
          items={[
            { value: 'pix', label: 'PIX', icon: QrCode, sublabel: 'Aprovação na hora' },
            { value: 'card', label: 'Cartão', icon: CreditCard, sublabel: `Até ${MAX_INSTALLMENTS}x sem juros` },
          ]}
        />

        {loadingBuyer ? (
          <Skeleton variant="row" className="h-16" />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="CPF ou CNPJ" required className="sm:col-span-2">
              <Input value={cpf} onChange={(e) => setCpf(maskDocument(e.target.value))} placeholder="000.000.000-00" inputMode="numeric" mono />
            </Field>
            {method === 'card' && (
              <>
                <Field label="CEP" error={holderErrors.postalCode} required>
                  <Input
                    value={holder.postalCode}
                    onChange={(e) => setHolder((h) => ({ ...h, postalCode: maskCep(e.target.value) }))}
                    placeholder="00000-000"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    mono
                  />
                </Field>
                <Field label="Número do endereço" error={holderErrors.addressNumber} required>
                  <Input value={holder.addressNumber} onChange={(e) => setHolder((h) => ({ ...h, addressNumber: e.target.value.slice(0, 10) }))} placeholder="123" />
                </Field>
                <Field label="Celular" error={holderErrors.phone} required className="sm:col-span-2">
                  <Input
                    value={holder.phone}
                    onChange={(e) => setHolder((h) => ({ ...h, phone: maskPhone(e.target.value) }))}
                    placeholder="(00) 00000-0000"
                    inputMode="tel"
                    autoComplete="tel"
                    mono
                  />
                </Field>
              </>
            )}
          </div>
        )}

        {method === 'card' && (
          <CardPaymentForm
            value={card}
            onChange={(next) => {
              setCard(next)
              setCardErrors({})
            }}
            installments={installments}
            onInstallmentsChange={setInstallments}
            total={REVISION_PRICE}
            errors={cardErrors}
            disabled={loading}
          />
        )}

        {error && (
          <p className="type-small rounded-xl border border-danger/25 bg-danger/10 px-3 py-2 text-center text-danger" role="alert">
            {error}
          </p>
        )}

        <SecurePaymentBadge />
      </div>
    </Modal>
  )
}

export default RevisionPaymentModal
