import { StatusBadge } from '@/components/ui/StatusBadge'
import { PAYMENT_STATUS_LABELS, type DashboardOrder } from '@/types'

/** Pedido cancelado, reembolsado ou contestado: some das etapas, mas o cliente ainda o encontra. */
export function ClosedOrderRow({ order }: { order: DashboardOrder }) {
  const disputed = order.paymentStatus === 'disputed'
  const refunded = order.paymentStatus === 'refunded'
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-elevated p-4">
      <div className="min-w-0 flex-[1_1_14rem]">
        <p className="text-sm font-semibold text-foreground">
          {order.productName}
          {order.projectName && <span className="font-normal text-muted">, {order.projectName}</span>}
        </p>
        <p className="type-small mt-0.5 text-muted">
          {disputed
            ? 'O projeto está suspenso enquanto a operadora do cartão analisa a contestação.'
            : refunded
              ? 'O pagamento foi reembolsado.'
              : 'Este projeto foi cancelado. Em caso de dúvida, abra um chamado.'}
        </p>
      </div>
      <StatusBadge tone={disputed ? 'danger' : 'neutral'} size="sm">
        {disputed || refunded ? PAYMENT_STATUS_LABELS[order.paymentStatus!] : 'Cancelado'}
      </StatusBadge>
    </div>
  )
}

export default ClosedOrderRow
