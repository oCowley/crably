'use client'

import type { ReactNode } from 'react'
import { Mail, Package, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatDate } from '@/lib/dates'
import { PRIORITY_TONE, STATUS_TONE_CLASSES, TICKET_STATUS_TONE } from '@/lib/status-styles'
import { CATEGORY_LABELS, PRIORITY_LABELS, TICKET_STATUS_HINT, TICKET_STATUS_ICONS, TICKET_STATUS_LABELS, type Ticket } from '@/lib/tickets'
import { cn } from '@/lib/cn'

interface Props {
  open: boolean
  onClose: () => void
  ticket: Ticket | null
  /** Admin: mostra o cliente e a prioridade. */
  showCustomer?: boolean
  /** Admin: ações de status no rodapé. */
  actions?: ReactNode
}

function Meta({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-elevated p-3.5">
      <p className="type-small mb-1 text-muted">{label}</p>
      <div className="text-sm font-medium text-foreground">{children}</div>
    </div>
  )
}

export function TicketDetailModal({ open, onClose, ticket, showCustomer = false, actions }: Props) {
  const tone = ticket ? TICKET_STATUS_TONE[ticket.status] : 'neutral'
  const Icon = ticket ? TICKET_STATUS_ICONS[ticket.status] : null

  return (
    <Modal
      open={open && Boolean(ticket)}
      onClose={onClose}
      size="md"
      title={ticket?.subject}
      description={ticket ? `#${ticket.id.slice(0, 8)}` : undefined}
      footer={
        <>
          {actions}
          <Button type="button" variant="secondary" onClick={onClose}>
            Fechar
          </Button>
        </>
      }
    >
      {ticket && Icon && (
        <div className="space-y-4 pt-2">
          <div className={cn('flex items-center gap-3 rounded-xl border p-4', STATUS_TONE_CLASSES[tone])}>
            <Icon size={18} className="shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">{TICKET_STATUS_LABELS[ticket.status]}</p>
              <p className="type-small mt-0.5 opacity-80">{TICKET_STATUS_HINT[ticket.status]}</p>
            </div>
            {showCustomer && (
              <StatusBadge tone={PRIORITY_TONE[ticket.priority]} size="sm" className="ml-auto">
                {PRIORITY_LABELS[ticket.priority]}
              </StatusBadge>
            )}
          </div>

          {ticket.description && (
            <div>
              <p className="type-label mb-1.5 text-muted">Mensagem</p>
              <div className="rounded-xl border border-border bg-elevated p-4">
                <p className="type-body-sm whitespace-pre-wrap text-secondary">{ticket.description}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Meta label="Categoria">{CATEGORY_LABELS[ticket.category]}</Meta>
            <Meta label="Aberto em">{formatDate(ticket.date)}</Meta>
          </div>

          {showCustomer && (ticket.userName || ticket.userEmail) && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-3.5">
              <User size={14} className="shrink-0 text-muted" aria-hidden="true" />
              <div className="min-w-0">
                <p className="type-small text-muted">Cliente</p>
                <p className="truncate text-sm font-medium text-foreground">{ticket.userName || ticket.userEmail}</p>
                {ticket.userName && ticket.userEmail && (
                  <p className="type-small flex items-center gap-1 truncate text-muted">
                    <Mail size={10} aria-hidden="true" />
                    {ticket.userEmail}
                  </p>
                )}
              </div>
            </div>
          )}

          {ticket.orderId && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-3.5">
              <Package size={14} className="shrink-0 text-muted" aria-hidden="true" />
              <div className="min-w-0">
                <p className="type-small text-muted">Pedido vinculado</p>
                <p className="truncate text-sm font-medium text-foreground">{ticket.orderName ?? `${ticket.orderId.slice(0, 12)}…`}</p>
              </div>
            </div>
          )}

          {!showCustomer && (
            <p className="type-small rounded-xl border border-border bg-elevated p-3.5 leading-relaxed text-muted">
              As atualizações deste chamado chegam no seu e-mail cadastrado. Nosso time responde em até 24h úteis.
            </p>
          )}
        </div>
      )}
    </Modal>
  )
}

export default TicketDetailModal
