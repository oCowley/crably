'use client'

import { AlertCircle, ArrowRight, CreditCard, Lock, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sticker } from '@/components/ui/Sticker'
import { Tabs } from '@/components/ui/Tabs'
import { DISCOUNT_PCT, MAX_INSTALLMENTS } from '@/lib/constants'
import { formatBRL } from '@/lib/money'

export type PaymentMethod = 'pix' | 'card'

interface Props {
  subtotal: number
  discountAmount: number
  total: number
  isFirstPurchase: boolean
  checkingDiscount: boolean
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (m: PaymentMethod) => void
  onCheckout: () => void
  loading: boolean
  /** Dados do comprador completos. */
  canCheckout: boolean
  loadingBuyer: boolean
  error: string | null
}

export function OrderSummaryCard({
  subtotal,
  discountAmount,
  total,
  isFirstPurchase,
  checkingDiscount,
  paymentMethod,
  onPaymentMethodChange,
  onCheckout,
  loading,
  canCheckout,
  loadingBuyer,
  error,
}: Props) {
  return (
    <Card as="aside" padding="none" className="sticky top-24 p-5" aria-label="Resumo do pedido">
      <h2 className="font-display text-base font-bold text-foreground">Resumo do pedido</h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-secondary">Subtotal</dt>
          <dd className="tabular-nums text-foreground">{formatBRL(subtotal)}</dd>
        </div>

        {checkingDiscount ? (
          <div className="flex items-center justify-between" aria-busy="true">
            <Skeleton variant="text" className="w-40" />
            <Skeleton variant="text" className="w-16" />
          </div>
        ) : (
          isFirstPurchase && (
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-secondary">
                1ª compra
                <Sticker tone="sun" size="sm">
                  -{DISCOUNT_PCT}%
                </Sticker>
              </dt>
              <dd className="tabular-nums font-semibold text-success">-{formatBRL(discountAmount)}</dd>
            </div>
          )
        )}

        <div className="flex items-end justify-between border-t border-border pt-3">
          <dt className="font-semibold text-foreground">Total</dt>
          <dd className="font-display text-2xl font-bold tabular-nums tracking-h2 text-foreground">{formatBRL(total)}</dd>
        </div>
      </dl>

      <div className="mt-5">
        <p className="type-label mb-2 text-muted">Forma de pagamento</p>
        <Tabs<PaymentMethod>
          value={paymentMethod}
          onChange={onPaymentMethodChange}
          variant="pill"
          fill
          items={[
            { value: 'pix', label: 'PIX', icon: QrCode, sublabel: 'Aprovação na hora' },
            { value: 'card', label: 'Cartão', icon: CreditCard, sublabel: `Até ${MAX_INSTALLMENTS}x sem juros` },
          ]}
        />
      </div>

      <Button className="mt-4 w-full" size="lg" onClick={onCheckout} disabled={!canCheckout} loading={loading} iconRight={ArrowRight}>
        {paymentMethod === 'pix' ? 'Gerar PIX' : 'Pagar com cartão'}
      </Button>

      {!canCheckout && !loadingBuyer && (
        <p className="type-small mt-2 flex items-center justify-center gap-1.5 text-warning">
          <AlertCircle size={12} aria-hidden="true" />
          Preencha CPF e data de nascimento
        </p>
      )}

      {error && (
        <p className="type-small mt-3 rounded-xl border border-danger/25 bg-danger/10 px-3 py-2 text-center text-danger" role="alert">
          {error}
        </p>
      )}

      <p className="type-small mt-4 flex items-center justify-center gap-1.5 text-muted">
        <Lock size={11} aria-hidden="true" />
        Pagamento seguro via Asaas
      </p>
    </Card>
  )
}

export default OrderSummaryCard
