import { StatusBadge } from '@/components/ui/StatusBadge'
import { PAYMENT_STATUS_TONE } from '@/lib/status-styles'
import { PAYMENT_STATUS_LABELS, type PaymentStatus } from '@/types'

/** Situação do pagamento do pedido; cancelamento aparece junto porque muda o que fazer com o dinheiro. */
export function PaymentBadge({ payment, cancelled, size = 'sm' }: { payment: PaymentStatus; cancelled?: boolean; size?: 'sm' | 'md' }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <StatusBadge tone={PAYMENT_STATUS_TONE[payment]} size={size}>
        {PAYMENT_STATUS_LABELS[payment]}
      </StatusBadge>
      {cancelled && (
        <StatusBadge tone="neutral" size={size}>
          Cancelado
        </StatusBadge>
      )}
    </span>
  )
}

export default PaymentBadge
