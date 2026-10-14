'use client'

import { Briefcase, Pencil, Trash2 } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sticker } from '@/components/ui/Sticker'
import { DEV_STATUS_TONE, STATUS_FILL_CLASSES, type DevStatus } from '@/lib/status-styles'
import { cn } from '@/lib/cn'

export type DevBase = {
  id: string
  name: string
  email: string
  specialty: string[]
  activeProjects: number
  completedProjects: number
  joinedAt: string
  avatar?: string
}

export type Dev = DevBase & { status: DevStatus; lastSeen: Date | null }

export const DEV_STATUS_LABELS: Record<DevStatus, string> = { online: 'Disponível', ocupado: 'Ocupado', offline: 'Offline' }
export const AVATAR_STATUS: Record<DevStatus, 'online' | 'busy' | 'offline'> = { online: 'online', ocupado: 'busy', offline: 'offline' }

interface Props {
  dev: Dev
  onEdit: (d: Dev) => void
  onDelete: (d: Dev) => void
  onViewProjects: (d: Dev) => void
}

/** Card do dev: presença real no avatar, números em sticker, ações no rodapé. */
export function DevCard({ dev, onEdit, onDelete, onViewProjects }: Props) {
  const tone = DEV_STATUS_TONE[dev.status]
  return (
    <Card as="article" padding="none" className="relative flex flex-col items-center gap-3 overflow-hidden px-4 pb-4 pt-6 text-center">
      <span className={cn('absolute left-1/2 top-0 h-[3px] w-10 -translate-x-1/2 rounded-b-full', STATUS_FILL_CLASSES[tone])} aria-hidden="true" />
      <Avatar name={dev.name} src={dev.avatar} size="xl" status={AVATAR_STATUS[dev.status]} />
      <div className="min-w-0 max-w-full">
        <p className="truncate text-sm font-semibold text-foreground">{dev.name}</p>
        <p className="truncate type-small text-muted">{dev.email}</p>
      </div>
      <Badge tone={tone} size="sm" dot={dev.status === 'online' ? 'pulse' : true}>
        {DEV_STATUS_LABELS[dev.status]}
      </Badge>
      {dev.specialty.length > 0 && (
        <p className="type-small leading-relaxed text-muted">
          {dev.specialty.slice(0, 3).join(', ')}
          {dev.specialty.length > 3 && ` +${dev.specialty.length - 3}`}
        </p>
      )}
      <div className="mt-1 grid w-full grid-cols-2 gap-2">
        <div className="rounded-xl bg-elevated py-2.5">
          <Sticker tone="cobalt" size="md" className="font-display">
            {dev.activeProjects}
          </Sticker>
          <p className="type-small mt-1.5 text-muted">ativos</p>
        </div>
        <div className="rounded-xl bg-elevated py-2.5">
          <Sticker tone="surface" size="md" className="font-display">
            {dev.completedProjects}
          </Sticker>
          <p className="type-small mt-1.5 text-muted">entregues</p>
        </div>
      </div>
      <div className="flex items-center gap-0.5 pt-1">
        <Button variant="ghost" size="icon" onClick={() => onViewProjects(dev)} aria-label={`Projetos de ${dev.name}`}>
          <Briefcase size={14} />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onEdit(dev)} aria-label={`Editar ${dev.name}`}>
          <Pencil size={14} />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(dev)} aria-label={`Excluir ${dev.name}`} className="hover:text-danger">
          <Trash2 size={14} />
        </Button>
      </div>
    </Card>
  )
}

export default DevCard
