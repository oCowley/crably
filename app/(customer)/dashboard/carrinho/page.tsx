'use client'

import { useEffect, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { authFetch } from '@/lib/api-client'
import { isAddonId, withFirstPurchaseDiscount } from '@/lib/order-pricing'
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
import { OrderSummaryCard, type PaymentMethod } from '@/components/dashboard/OrderSummaryCard'
import ConfigurarPedidoModal, { type ConfirmData } from '@/components/dashboard/ConfigurarPedidoModal'
import PixPaymentModal from '@/components/dashboard/PixPaymentModal'
import { maskDocument } from '@/lib/masks'
import type { CartItem } from '@/types'

type PixData = { paymentId: string; qrCodeImage: string; copiaECola: string }

export default function CarrinhoPage() {
  const { items, removeItem, updateItem, clearCart } = useCart()
  const { user, profile } = useAuth()

  const [editingItem, setEditingItem] = useState<CartItem | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [isFirstPurchase, setIsFirstPurchase] = useState(false)
  const [checkingDiscount, setCheckingDiscount] = useState(true)
  const [loading, setLoading] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [redirecting, setRedirecting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [pixData, setPixData] = useState<PixData | null>(null)
  const [pixOpen, setPixOpen] = useState(false)

  // Dados do comprador
  const [cpf, setCpf] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [loadingBuyer, setLoadingBuyer] = useState(true)

  useEffect(() => {
    if (!user) return

    async function init() {
      try {
        const [ordersSnap, userSnap] = await Promise.all([
          getDocs(query(collection(db, 'orders'), where('userId', '==', user!.uid))),
          getDoc(doc(db, 'users', user!.uid)),
        ])

        // Pedidos não pagos (checkout abandonado) não consomem o desconto de primeira compra
        setIsFirstPurchase(!ordersSnap.docs.some((d) => d.data().status !== 'pending_payment'))

        if (userSnap.exists()) {
          const data = userSnap.data()
          setCpf((data.cpf as string) || '')
          setBirthDate((data.birthDate as string) || '')
        }
      } finally {
        setCheckingDiscount(false)
        setLoadingBuyer(false)
      }
    }

    init()
  }, [user])

  // Desconto de primeira compra por item, igual ao que o servidor cobra
  const subtotal = items.reduce((sum, item) => sum + item.finalPrice, 0)
  const total = items.reduce((sum, item) => sum + (isFirstPurchase ? withFirstPurchaseDiscount(item.finalPrice) : item.finalPrice), 0)
  const discountAmount = Math.round((subtotal - total) * 100) / 100

  const rawCpf = cpf.replace(/\D/g, '')
  const buyerDataComplete = (rawCpf.length === 11 || rawCpf.length === 14) && birthDate.length > 0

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
      couponCode: data.couponCode,
    })
    setEditOpen(false)
  }

  async function handleCheckout() {
    if (!user || items.length === 0 || !buyerDataComplete) return
    setLoading(true)
    setCheckoutError(null)
    try {
      // Persiste dados do comprador antes de ir ao pagamento (sem máscara)
      await setDoc(doc(db, 'users', user.uid), { cpf: cpf.replace(/\D/g, ''), birthDate, updatedAt: serverTimestamp() }, { merge: true })

      // O servidor recalcula cada preço; finalPrice vai só para conferir que bate com o que o cliente viu
      const itemsWithDiscount = isFirstPurchase
        ? items.map((item) => ({ ...item, finalPrice: withFirstPurchaseDiscount(item.finalPrice) }))
        : items

      const res = await authFetch('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({
          items: itemsWithDiscount,
          method: paymentMethod,
          buyerName: profile?.name ?? '',
          buyerCpf: rawCpf,
        }),
      })

      if (!res.ok) {
        const failure = (await res.json().catch(() => null)) as { error?: string } | null
        setCheckoutError(failure?.error ?? 'Erro ao iniciar o pagamento. Tente novamente.')
        return
      }

      const data = (await res.json()) as {
        url?: string
        pix?: PixData
        error?: string
      }

      if (data.pix) {
        // PIX transparente: QR Code no nosso site; carrinho só limpa após confirmar
        setPixData(data.pix)
        setPixOpen(true)
      } else if (data.url) {
        // Cartão: redirect de página inteira para o checkout hospedado do Asaas
        // (iframe é bloqueado pelo X-Frame-Options: SAMEORIGIN do Asaas)
        setRedirecting(true)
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
        <p className="type-body-sm text-secondary">Redirecionando para o pagamento seguro…</p>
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
      <PageHeader title="Carrinho" description={`${items.length} ${items.length === 1 ? 'item' : 'itens'} no carrinho`} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Coluna esquerda: itens + dados do comprador */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <CartItemCard key={item.id} item={item} onEdit={() => openEdit(item)} onRemove={() => removeItem(item.id)} />
          ))}

          <Card as="section" padding="none" className="p-5" aria-labelledby="buyer-title">
            <CardHeader
              title={<span id="buyer-title">Dados do comprador</span>}
              action={
                loadingBuyer ? null : buyerDataComplete ? (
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
              </div>
            )}
          </Card>
        </div>

        {/* Resumo */}
        <div className="lg:col-span-1">
          <OrderSummaryCard
            subtotal={subtotal}
            discountAmount={discountAmount}
            total={total}
            isFirstPurchase={isFirstPurchase}
            checkingDiscount={checkingDiscount}
            paymentMethod={paymentMethod}
            onPaymentMethodChange={setPaymentMethod}
            onCheckout={handleCheckout}
            loading={loading}
            canCheckout={buyerDataComplete}
            loadingBuyer={loadingBuyer}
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
          initialCoupon={editingItem.couponCode}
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
