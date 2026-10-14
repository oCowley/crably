'use client'

import { ChevronRight, Package, User } from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { formatRelative } from '@/lib/dates'
import { PRIORITY_TONE, STATUS_TONE_CLASSES, TICKET_STATUS_TONE } from '@/lib/status-styles'
import { CATEGORY_LABELS, PRIORITY_LABELS, TICKET_STATUS_ICONS, TICKET_STATUS_LABELS, type Ticket } from '@/lib/tickets'
import { cn } from '@/lib/cn'

interface Props {
  ticket: Ticket
  onClick: () => void
  /** Admin: mostra o cliente e a prioridade. */
  showCustomer?: boolean
}

export function TicketRow({ ticket, onClick, showCustomer = false }: Props) {
  const tone = TICKET_STATUS_TONE[ticket.status]
  const Icon = TICKET_STATUS_ICONS[ticket.status]

  return (
    <button type="button" onClick={onClick} className="press flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-elevated">
      <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', STATUS_TONE_CLASSES[tone])} aria-hidden="true">
        <Icon size={15} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{ticket.subject}</span>
          {showCustomer && ticket.priority === 'alta' && (
            <StatusBadge tone={PRIORITY_TONE.alta} size="sm">
              {PRIORITY_LABELS.alta}
            </StatusBadge>
          )}
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 type-small text-muted">
          <span>{CATEGORY_LABELS[ticket.category]}</span>
          {showCustomer && (ticket.userName || ticket.userEmail) && (
            <span className="flex items-center gap-1 truncate">
              <User size={10} aria-hidden="true" />
              {ticket.userName || ticket.userEmail}
            </span>
          )}
          {ticket.orderName && (
            <span className="flex items-center gap-1 truncate">
              <Package size={10} aria-hidden="true" />
              {ticket.orderName}
            </span>
          )}
          <span>{formatRelative(ticket.date)}</span>
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-3">
        <StatusBadge tone={tone} size="sm" className="hidden sm:inline-flex">
          {TICKET_STATUS_LABELS[ticket.status]}
        </StatusBadge>
        <ChevronRight size={14} className="text-muted" aria-hidden="true" />
      </span>
    </button>
  )
}

export default TicketRow
