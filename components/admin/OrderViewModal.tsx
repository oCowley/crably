'use client'

import { Calendar, Code2, DollarSign, Globe, Package } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatDate } from '@/lib/dates'
import { formatBRL } from '@/lib/money'
import { PaymentBadge } from './PaymentBadge'
import type { AdminOrderRow } from './types'

interface Props {
  open: boolean
  onClose: () => void
  order: AdminOrderRow | null
  onEdit?: (order: AdminOrderRow) => void
}

function Meta({ icon: Icon, label, children }: { icon: typeof Package; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-elevated p-3.5">
      <Icon size={15} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
      <div className="min-w-0">
        <p className="type-small text-muted">{label}</p>
        <div className="mt-0.5 text-sm font-medium text-foreground">{children}</div>
      </div>
    </div>
  )
}

export function OrderViewModal({ open, onClose, order, onEdit }: Props) {
  return (
    <Modal
      open={open && Boolean(order)}
      onClose={onClose}
      size="md"
      title={order?.product}
      description={order ? <span className="font-mono">{order.id}</span> : undefined}
      footer={
        <>
          {order && onEdit && (
            <Button variant="secondary" onClick={() => onEdit(order)}>
              Editar
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Fechar
          </Button>
        </>
      }
    >
      {order && (
        <div className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <PaymentBadge payment={order.payment} cancelled={order.cancelled} size="md" />
            {order.status !== 'pending_payment' && (
              <>
                <StatusBadge status={order.status} size="sm" />
                <StatusBadge stage={order.projectStage} size="sm" />
              </>
            )}
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-border bg-elevated p-4">
            <Avatar name={order.customer} size="md" />
            <div className="min-w-0">
              <p className="type-small text-muted">Cliente</p>
              <p className="text-sm font-semibold text-foreground">{order.customer}</p>
              {order.email && <p className="type-small text-secondary">{order.email}</p>}
              {order.businessName && <p className="type-small mt-0.5 text-muted">{order.businessName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Meta icon={Package} label="Produto">
              {order.product}
            </Meta>
            <Meta icon={DollarSign} label="Valor">
              <span className="font-display font-bold tabular-nums">{formatBRL(order.price)}</span>
            </Meta>
            <Meta icon={Code2} label="Dev responsável">
              {order.devName ?? <span className="text-muted">Não atribuído</span>}
            </Meta>
            <Meta icon={Calendar} label="Data do pedido">
              {formatDate(order.date)}
            </Meta>
          </div>

          {order.projectStage !== 'pending_payment' && (
            <div className="rounded-xl border border-border bg-elevated px-4 pb-3 pt-4">
              <p className="type-label mb-3 text-muted">Etapa do cliente</p>
              <ProjectStageStrip current={order.projectStage} size="sm" labels="current" />
            </div>
          )}

          {order.deployUrl && (
            <Meta icon={Globe} label="Preview">
              <a href={order.deployUrl.startsWith('http') ? order.deployUrl : `https://${order.deployUrl}`} target="_blank" rel="noopener noreferrer" className="font-mono text-cobalt hover:underline">
                {order.deployUrl}
              </a>
            </Meta>
          )}

          {order.adminNotes && (
            <div className="rounded-xl border border-border bg-elevated p-4">
              <p className="type-label mb-1.5 text-muted">Observações internas</p>
              <p className="type-body-sm whitespace-pre-wrap text-secondary">{order.adminNotes}</p>
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

export default OrderViewModal
