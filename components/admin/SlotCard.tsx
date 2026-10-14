'use client'

import { CheckCircle2, Clock, Flag, Trash2, Video } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { SLOT_TONE, STATUS_TONE_CLASSES, type SlotState } from '@/lib/status-styles'
import { cn } from '@/lib/cn'
import type { MeetSlot } from '@/types'

export type SlotWithMeta = MeetSlot & { concluded?: boolean }

export const SLOT_LABEL: Record<SlotState, string> = { livre: 'Disponível', aguardando_link: 'Aguardando link', confirmado: 'Meet confirmado', concluido: 'Concluído' }

export function slotState(slot: SlotWithMeta): SlotState {
  if (slot.concluded) return 'concluido'
  if (slot.meetLink) return 'confirmado'
  if (slot.orderId) return 'aguardando_link'
  return 'livre'
}

interface Props {
  slot: SlotWithMeta
  link: string
  confirming: boolean
  concluding: boolean
  onDelete: (id: string) => void
  onLinkChange: (id: string, val: string) => void
  onConfirm: (slot: SlotWithMeta) => void
  onConclude: (slot: SlotWithMeta) => void
}

/** Horário da agenda: livre (neutro), aguardando link (sun), confirmado (cobalt), concluído (success). */
export function SlotCard({ slot, link, confirming, concluding, onDelete, onLinkChange, onConfirm, onConclude }: Props) {
  const state = slotState(slot)
  const tone = SLOT_TONE[state]
  const href = slot.meetLink ? (slot.meetLink.startsWith('http') ? slot.meetLink : `https://${slot.meetLink}`) : undefined

  return (
    <div className={cn('space-y-3 rounded-2xl border p-4', state === 'livre' ? 'border-border bg-surface' : STATUS_TONE_CLASSES[tone])}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border', STATUS_TONE_CLASSES[tone])} aria-hidden="true">
            <Clock size={15} />
          </span>
          <div>
            <p className="font-display text-base font-bold leading-none text-foreground">{slot.hour}</p>
            <p className="type-small mt-1 text-muted">{slot.orderId ? `Pedido ${slot.orderId.slice(0, 8)}` : 'Horário livre'}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <StatusBadge tone={tone} size="sm">
            {SLOT_LABEL[state]}
          </StatusBadge>
          {state === 'livre' && (
            <Button variant="ghost" size="icon" onClick={() => onDelete(slot.id)} aria-label="Remover horário" className="h-8 w-8 hover:text-danger">
              <Trash2 size={13} />
            </Button>
          )}
        </div>
      </div>

      {state === 'aguardando_link' && (
        <div className="flex gap-2 pt-1">
          <Input value={link} onChange={(e) => onLinkChange(slot.id, e.target.value)} placeholder="meet.google.com/xxx-xxxx-xxx" size="sm" mono aria-label="Link do meet" wrapperClassName="min-w-0 flex-1" />
          <Button size="sm" onClick={() => onConfirm(slot)} disabled={!link} loading={confirming} iconLeft={Video} className="shrink-0">
            Enviar
          </Button>
        </div>
      )}

      {state === 'confirmado' && href && (
        <div className="flex items-center gap-2 pt-1">
          <a href={href} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-mono text-xs text-cobalt hover:underline">
            {slot.meetLink}
          </a>
          <Button size="sm" variant="secondary" onClick={() => onConclude(slot)} loading={concluding} iconLeft={Flag} className="shrink-0 text-success hover:text-success">
            Concluído
          </Button>
        </div>
      )}

      {state === 'concluido' && (
        <p className="flex items-center gap-1.5 type-small text-success">
          <CheckCircle2 size={12} aria-hidden="true" />
          Meet realizado. O desenvolvimento começou.
        </p>
      )}
    </div>
  )
}

export default SlotCard
