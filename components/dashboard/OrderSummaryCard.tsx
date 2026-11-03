'use client'

import { useState, type ReactNode } from 'react'
import { AlertCircle, ArrowRight, CreditCard, Lock, QrCode, ShieldCheck, Tag, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sticker } from '@/components/ui/Sticker'
import { Tabs } from '@/components/ui/Tabs'
import { DISCOUNT_PCT, MAX_INSTALLMENTS } from '@/lib/constants'
import { formatBRL } from '@/lib/money'
import { discountLabel, parseCoupon, type CartDiscount } from '@/lib/order-pricing'

export type PaymentMethod = 'pix' | 'card'

interface Props {
  subtotal: number
  discount: CartDiscount | null
  discountAmount: number
  total: number
  checkingDiscount: boolean
  couponCode: string | null
  onCouponChange: (code: string | null) => void
  paymentMethod: PaymentMethod
  onPaymentMethodChange: (m: PaymentMethod) => void
  /** Formulário do cartão (exibido quando a forma é cartão). */
  cardForm?: ReactNode
  onCheckout: () => void
  loading: boolean
  canCheckout: boolean
  /** O que falta para liberar o pagamento. */
  missingHint: string | null
  error: string | null
}

/** Checkout da Crably: preço original, cupom, desconto (o maior), forma de pagamento e cartão na própria tela. */
export function OrderSummaryCard({
  subtotal,
  discount,
  discountAmount,
  total,
  checkingDiscount,
  couponCode,
  onCouponChange,
  paymentMethod,
  onPaymentMethodChange,
  cardForm,
  onCheckout,
  loading,
  canCheckout,
  missingHint,
  error,
}: Props) {
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const coupon = parseCoupon(couponCode)
  // Cupom aplicado, mas a 1ª compra dá mais desconto: os dois não acumulam
  const couponOutranked = Boolean(coupon && discount?.kind === 'primeira_compra')

  function applyCoupon() {
    const parsed = parseCoupon(couponInput)
    if (!parsed) {
      setCouponError('Cupom inválido ou expirado.')
      return
    }
    onCouponChange(parsed.code)
    setCouponInput('')
    setCouponError('')
  }

  return (
    <Card as="aside" padding="none" className="sticky top-24 p-5" aria-label="Checkout">
      <h2 className="font-display text-base font-bold text-foreground">Resumo do pedido</h2>

      {/* cupom */}
      <div className="mt-4">
        {coupon ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-brand/25 bg-brand/10 px-3 py-2">
            <span className="flex min-w-0 items-center gap-2">
              <Tag size={13} className="shrink-0 text-brand" aria-hidden="true" />
              <span className="font-mono text-xs font-bold text-brand-ink">{coupon.code}</span>
              <span className="type-small text-muted">{coupon.pct}% off</span>
            </span>
            <button
              type="button"
              onClick={() => onCouponChange(null)}
              className="press shrink-0 rounded-md p-1 text-muted transition-colors hover:text-foreground"
              aria-label="Remover cupom"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <Input
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase())
                  setCouponError('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    applyCoupon()
                  }
                }}
                placeholder="CUPOM DE DESCONTO"
                size="sm"
                mono
                invalid={Boolean(couponError)}
                aria-label="Cupom de desconto"
                className="uppercase"
              />
              <Button type="button" size="sm" variant="secondary" onClick={applyCoupon} disabled={!couponInput.trim()}>
                Aplicar
              </Button>
            </div>
            {couponError && (
              <p className="type-small text-danger" role="alert">
                {couponError}
              </p>
            )}
          </div>
        )}
        {couponOutranked && (
          <p className="type-small mt-1.5 text-muted">
            Cupom e 1ª compra não acumulam: aplicamos o maior desconto ({DISCOUNT_PCT}% da 1ª compra).
          </p>
        )}
      </div>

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
          discount && (
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-secondary">
                {discountLabel(discount)}
                <Sticker tone="sun" size="sm">
                  -{discount.pct}%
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

      {paymentMethod === 'card' && cardForm && <div className="mt-4">{cardForm}</div>}

      <Button className="mt-4 w-full" size="lg" onClick={onCheckout} disabled={!canCheckout} loading={loading} iconRight={paymentMethod === 'card' ? Lock : ArrowRight}>
        {paymentMethod === 'pix' ? 'Gerar PIX' : `Pagar ${formatBRL(total)}`}
      </Button>

      {!canCheckout && missingHint && (
        <p className="type-small mt-2 flex items-center justify-center gap-1.5 text-center text-warning">
          <AlertCircle size={12} className="shrink-0" aria-hidden="true" />
          {missingHint}
        </p>
      )}

      {error && (
        <p className="type-small mt-3 rounded-xl border border-danger/25 bg-danger/10 px-3 py-2 text-center text-danger" role="alert">
          {error}
        </p>
      )}

      <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-border bg-elevated px-3 py-2.5">
        <ShieldCheck size={15} className="shrink-0 text-success" aria-hidden="true" />
        <p className="type-small text-secondary">
          Pagamento seguro, protegido por <span className="font-bold text-foreground">Asaas</span>
        </p>
      </div>
    </Card>
  )
}

export default OrderSummaryCard
