'use client'

import { RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { formatBRL } from '@/lib/money'
import type { DashboardOrder } from '@/types'

interface Props {
  order: DashboardOrder
  verifying: boolean
  onVerify: (order: DashboardOrder) => void
}

/** Pedido aguardando confirmação de pagamento (tom sun = dinheiro pendente). */
export function PendingOrderRow({ order, verifying, onVerify }: Props) {
  const failed = order.paymentStatus === 'failed'
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-sun/40 bg-sun/10 p-4">
      <div className="min-w-0 flex-[1_1_14rem]">
        <p className="text-sm font-semibold text-foreground">
          {order.productName}
          {order.projectName && <span className="font-normal text-muted">, {order.projectName}</span>}
        </p>
        <p className="type-small mt-0.5 text-muted">
          {failed ? 'O pagamento não foi aprovado e nada foi cobrado. Faça o pedido de novo com outro cartão ou PIX.' : 'Se você já concluiu o pagamento, clique em verificar.'}
        </p>
      </div>
      <Sticker tone="sun" size="md" className="font-mono">
        {formatBRL(order.price, { decimals: false })}
      </Sticker>
      {!failed && order.checkoutId && (
        <Button size="sm" variant="secondary" iconLeft={RefreshCw} loading={verifying} onClick={() => onVerify(order)}>
          Verificar
        </Button>
      )}
    </div>
  )
}

export default PendingOrderRow
