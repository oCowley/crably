'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, ShoppingBag } from 'lucide-react'
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { authFetch } from '@/lib/api-client'
import { digits, maskCep, validateCard, validateHolder, type CardFields, type FieldErrors } from '@/lib/card'
import { bestDiscount, cartItemListPrice, cartTotals, isAddonId, isLegacyCartItem, parseCoupon } from '@/lib/order-pricing'
import { usedFirstPurchase } from '@/lib/order-status'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { Sticker } from '@/components/ui/Sticker'
import { CartItemCard } from '@/components/dashboard/CartItemCard'
import { CardPaymentForm } from '@/components/dashboard/CardPaymentForm'
import { OrderSummaryCard, type PaymentMethod } from '@/components/dashboard/OrderSummaryCard'
import ConfigurarPedidoModal, { type ConfirmData } from '@/components/dashboard/ConfigurarPedidoModal'
import PixPaymentModal from '@/components/dashboard/PixPaymentModal'
import { maskDocument, maskPhone } from '@/lib/masks'
import type { CartItem } from '@/types'

type PixData = { paymentId: string; qrCodeImage: string; copiaECola: string }

const EMPTY_CARD: CardFields = { number: '', holderName: '', expiry: '', ccv: '' }

export default function CarrinhoPage() {
  const { items, couponCode, setCouponCode, removeItem, updateItem, clearCart } = useCart()
  const { user, profile } = useAuth()

  const [editingItem, setEditingItem] = useState<CartItem | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [isFirstPurchase, setIsFirstPurchase] = useState(false)
  const [checkingDiscount, setCheckingDiscount] = useState(true)
  const [loading, setLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState<string | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [pixData, setPixData] = useState<PixData | null>(null)
  const [pixOpen, setPixOpen] = useState(false)

  // Dados do comprador
  const [cpf, setCpf] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [phone, setPhone] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [addressNumber, setAddressNumber] = useState('')
  const [loadingBuyer, setLoadingBuyer] = useState(true)

  // Cartão (só em memória até o envio)
  const [card, setCard] = useState<CardFields>(EMPTY_CARD)
  const [installments, setInstallments] = useState(1)
  const [cardErrors, setCardErrors] = useState<FieldErrors<CardFields>>({})
  const [holderErrors, setHolderErrors] = useState<FieldErrors<{ postalCode: string; addressNumber: string; phone: string }>>({})

  useEffect(() => {
    if (!user) return

    async function init() {
      try {
        const [ordersSnap, userSnap] = await Promise.all([
          getDocs(query(collection(db, 'orders'), where('userId', '==', user!.uid))),
          getDoc(doc(db, 'users', user!.uid)),
        ])

        // Pedidos não pagos (checkout abandonado) não consomem o desconto de primeira compra
        setIsFirstPurchase(!ordersSnap.docs.some((d) => usedFirstPurchase(d.data())))

        if (userSnap.exists()) {
          const data = userSnap.data()
          setCpf(maskDocument((data.cpf as string) || ''))
          setBirthDate((data.birthDate as string) || '')
          setPhone(maskPhone((data.phone as string) || ''))
          setPostalCode(maskCep((data.postalCode as string) || ''))
          setAddressNumber((data.addressNumber as string) || '')
        }
      } finally {
        setCheckingDiscount(false)
        setLoadingBuyer(false)
      }
    }

    init()
  }, [user])

  // Preço original de cada item; desconto do carrinho = cupom OU 1ª compra (o maior)
  const legacyItems = items.filter(isLegacyCartItem)
  const listPrices = items.map((item) => (isLegacyCartItem(item) ? item.finalPrice : cartItemListPrice(item)))
  const discount = bestDiscount(parseCoupon(couponCode), isFirstPurchase)
  const { subtotal, discountAmount, total } = cartTotals(listPrices, discount)

  const rawCpf = digits(cpf)
  const buyerDataComplete = (rawCpf.length === 11 || rawCpf.length === 14) && birthDate.length > 0
  const holderComplete = digits(postalCode).length === 8 && addressNumber.trim().length > 0 && digits(phone).length >= 10
  const missingHint =
    legacyItems.length > 0
      ? 'Revise os itens marcados no carrinho'
      : !buyerDataComplete
        ? 'Preencha CPF e data de nascimento'
        : paymentMethod === 'card' && !holderComplete
          ? 'Preencha CEP, número e celular'
          : null
  const canCheckout = !checkingDiscount && !loadingBuyer && missingHint === null

  function openEdit(item: CartItem) {
    setEditingItem(item)
    setEditOpen(true)
  }

  function handleEditConfirm(data: ConfirmData) {
    if (!editingItem) return
    updateItem(editingItem.id, {
      projectName: data.projectName,
      briefing: data.briefing,
      reference: data.reference,
      prazo: data.prazo,
      finalPrice: data.finalPrice,
      extraMeeting: data.extraMeeting,
      selectedAddons: data.selectedAddons,
    })
    setEditOpen(false)
  }

  async function handleCheckout() {
    if (!user || items.length === 0 || !canCheckout) return
    setCheckoutError(null)

    if (paymentMethod === 'card') {
      const cErr = validateCard(card)
      const hErr = validateHolder({ postalCode, addressNumber, phone })
      setCardErrors(cErr)
      setHolderErrors(hErr)
      if (Object.keys(cErr).length || Object.keys(hErr).length) return
    }

    setLoading(true)
    try {
      // Persiste dados do comprador (sem máscara) para a próxima compra; nada do cartão é salvo
      await setDoc(
        doc(db, 'users', user.uid),
        {
          cpf: rawCpf,
          birthDate,
          ...(digits(phone) ? { phone: digits(phone) } : {}),
          ...(digits(postalCode) ? { postalCode: digits(postalCode) } : {}),
          ...(addressNumber.trim() ? { addressNumber: addressNumber.trim() } : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )

      const res = await authFetch('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items,
          method: paymentMethod,
          couponCode,
          expectedTotal: total,
          buyerName: profile?.name ?? '',
          buyerCpf: rawCpf,
          ...(paymentMethod === 'card'
            ? { card, holder: { postalCode, addressNumber, phone }, installments }
            : {}),
        }),
      })

      const data = (await res.json().catch(() => ({}))) as {
        status?: 'paid' | 'pending'
        url?: string
        pix?: PixData
        error?: string
      }

      if (!res.ok) {
        setCheckoutError(data.error ?? 'Erro ao iniciar o pagamento. Tente novamente.')
        // Cartão recusado: o CVV nunca fica preenchido para uma nova tentativa
        if (paymentMethod === 'card') setCard((c) => ({ ...c, ccv: '' }))
        return
      }

      if (data.status === 'paid' || data.status === 'pending') {
        setCard(EMPTY_CARD)
        setRedirecting(data.status === 'paid' ? 'Pagamento aprovado! Abrindo seus projetos…' : 'Pagamento em análise. Abrindo seus projetos…')
        clearCart()
        window.location.assign(data.status === 'paid' ? '/dashboard/projetos?success=true' : '/dashboard/projetos?pagamento=analise')
      } else if (data.pix) {
        // PIX transparente: QR Code no nosso site; carrinho só limpa após confirmar
        setPixData(data.pix)
        setPixOpen(true)
      } else if (data.url) {
        // Plano B: checkout hospedado do Asaas (cobrança direta indisponível no momento)
        setRedirecting('Redirecionando para o pagamento seguro…')
        clearCart()
        window.location.assign(data.url)
      } else {
        setCheckoutError(data.error ?? 'Erro desconhecido. Tente novamente.')
      }
    } catch {
      setCheckoutError('Erro de conexão. Verifique sua internet e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (redirecting) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-32 text-center" role="status" aria-live="polite">
        <Spinner size="lg" />
        <p className="type-body-sm text-secondary">{redirecting}</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="space-y-8">
        <PageHeader title="Carrinho" />
        <EmptyState
          icon={ShoppingBag}
          title="Seu carrinho está vazio"
          description="Escolha um modelo para começar o seu projeto."
          action={<Button href="/dashboard/contratar">Ver modelos</Button>}
        />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Checkout" description={`${items.length} ${items.length === 1 ? 'item' : 'itens'} no carrinho`} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Coluna esquerda: itens + dados do comprador */}
        <div className="space-y-4 lg:col-span-2">
          {legacyItems.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4" role="alert">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
              <p className="type-body-sm text-secondary">
                {legacyItems.length === 1 ? 'Um item foi adicionado' : 'Alguns itens foram adicionados'} antes da atualização do checkout. Clique em{' '}
                <strong>Editar</strong> e salve para atualizar o preço: {legacyItems.map((i) => i.projectName || i.productName).join(', ')}.
              </p>
            </div>
          )}

          {items.map((item) => (
            <CartItemCard key={item.id} item={item} onEdit={() => openEdit(item)} onRemove={() => removeItem(item.id)} />
          ))}

          <Card as="section" padding="none" className="p-5" aria-labelledby="buyer-title">
            <CardHeader
              title={<span id="buyer-title">Dados do comprador</span>}
              action={
                loadingBuyer ? null : buyerDataComplete && (paymentMethod === 'pix' || holderComplete) ? (
                  <Badge tone="success" size="sm" dot>
                    Dados preenchidos
                  </Badge>
                ) : (
                  <Sticker tone="sun" size="sm">
                    Obrigatório
                  </Sticker>
                )
              }
            />

            {loadingBuyer ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-busy="true">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="space-y-1.5">
                    <Skeleton variant="text" className="w-20" />
                    <Skeleton variant="row" className="h-10" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Nome" hint="Definido no cadastro">
                  <Input disabled value={profile?.name ?? ''} />
                </Field>
                <Field label="CPF ou CNPJ" required>
                  <Input value={cpf} onChange={(e) => setCpf(maskDocument(e.target.value))} placeholder="000.000.000-00" inputMode="numeric" mono />
                </Field>
                <Field label="Nascimento" required>
                  <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
                </Field>

                {paymentMethod === 'card' && (
                  <>
                    <Field label="CEP" error={holderErrors.postalCode} required>
                      <Input
                        value={postalCode}
                        onChange={(e) => setPostalCode(maskCep(e.target.value))}
                        placeholder="00000-000"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        mono
                      />
                    </Field>
                    <Field label="Número do endereço" error={holderErrors.addressNumber} required>
                      <Input value={addressNumber} onChange={(e) => setAddressNumber(e.target.value.slice(0, 10))} placeholder="123" />
                    </Field>
                    <Field label="Celular" error={holderErrors.phone} required>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(maskPhone(e.target.value))}
                        placeholder="(00) 00000-0000"
                        inputMode="tel"
                        autoComplete="tel"
                        mono
                      />
                    </Field>
                    <p className="type-small text-muted sm:col-span-3">Exigidos pela operadora para pagamentos com cartão.</p>
                  </>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Checkout */}
        <div className="lg:col-span-1">
          <OrderSummaryCard
            subtotal={subtotal}
            discount={discount}
            discountAmount={discountAmount}
            total={total}
            checkingDiscount={checkingDiscount}
            couponCode={couponCode}
            onCouponChange={setCouponCode}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={(m) => {
              setPaymentMethod(m)
              setCheckoutError(null)
            }}
            cardForm={
              <CardPaymentForm
                value={card}
                onChange={(next) => {
                  setCard(next)
                  setCardErrors({})
                }}
                installments={installments}
                onInstallmentsChange={setInstallments}
                total={total}
                errors={cardErrors}
                disabled={loading}
              />
            }
            onCheckout={handleCheckout}
            loading={loading}
            canCheckout={canCheckout}
            missingHint={loadingBuyer || checkingDiscount ? null : missingHint}
            error={checkoutError}
          />
        </div>
      </div>

      {pixData && (
        <PixPaymentModal
          key={pixData.paymentId}
          open={pixOpen}
          paymentId={pixData.paymentId}
          qrCodeImage={pixData.qrCodeImage}
          copiaECola={pixData.copiaECola}
          onClose={() => setPixOpen(false)}
          onPaid={() => {
            clearCart()
            window.location.assign('/dashboard/projetos?success=true')
          }}
        />
      )}

      {editingItem && (
        <ConfigurarPedidoModal
          open={editOpen}
          productName={editingItem.productName}
          productType={editingItem.productType}
          basePrice={editingItem.basePrice}
          initialData={{
            projectName: editingItem.projectName,
            briefing: editingItem.briefing,
            reference: editingItem.reference,
            prazo: editingItem.prazo,
            extraMeeting: editingItem.extraMeeting,
            selectedAddons: editingItem.selectedAddons?.filter(isAddonId),
          }}
          onClose={() => setEditOpen(false)}
          onConfirm={handleEditConfirm}
        />
      )}
    </div>
  )
}
