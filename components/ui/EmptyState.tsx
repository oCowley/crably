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
  neutral: 'ink',
  sun: 'brand',
  cobalt: 'ink',
  danger: 'danger',
}

/** Estado vazio: moldura tracejada de 2px com hachura, ícone em sticker inclinado. */
export function EmptyState({ icon, title, description, action, tone = 'neutral', size = 'md', className }: Props) {
  return (
    <div
      className={cn(
        'hatch flex flex-col items-center justify-center border-2 border-dashed border-ink text-center',
        size === 'md' ? 'px-6 py-16' : 'px-5 py-10',
        className
      )}
    >
      <IconTile icon={icon} tone={TONE[tone]} size={size === 'md' ? 'lg' : 'md'} sticker className="tilt-l mb-5" />
      <h3 className="type-h3 text-foreground">{title}</h3>
      {description && <p className="type-body-sm mt-1.5 max-w-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export default EmptyState
