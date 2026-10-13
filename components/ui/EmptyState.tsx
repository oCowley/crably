import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { IconTile, type IconTileTone } from './IconTile'

interface Props {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  tone?: 'neutral' | 'sun' | 'cobalt' | 'danger'
  size?: 'sm' | 'md'
  className?: string
}

const TONE: Record<NonNullable<Props['tone']>, IconTileTone> = {
  neutral: 'neutral',
  sun: 'sun',
  cobalt: 'cobalt',
  danger: 'danger',
}

/** Estado vazio em estilo sticker: ícone inclinado em tile ink + moldura tracejada. */
export function EmptyState({ icon, title, description, action, tone = 'neutral', size = 'md', className }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed border-ink/15',
        size === 'md' ? 'py-16 px-6' : 'py-10 px-5',
        className
      )}
    >
      <IconTile icon={icon} tone={TONE[tone]} size={size === 'md' ? 'lg' : 'md'} sticker className="tilt-l mb-5" />
      <h3 className="type-title text-foreground">{title}</h3>
      {description && <p className="type-body-sm text-muted mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
