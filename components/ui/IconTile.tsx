import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export type IconTileTone = 'brand' | 'cobalt' | 'sun' | 'success' | 'warning' | 'danger' | 'neutral'

const SOFT: Record<IconTileTone, string> = {
  brand: 'bg-brand/10 border-brand/20 text-brand',
  cobalt: 'bg-cobalt/10 border-cobalt/25 text-cobalt',
  sun: 'bg-sun/15 border-sun/40 text-sun-text',
  success: 'bg-success/10 border-success/25 text-success',
  warning: 'bg-warning/10 border-warning/25 text-warning',
  danger: 'bg-danger/10 border-danger/25 text-danger',
  neutral: 'bg-elevated border-border text-secondary',
}

const STICKER: Record<IconTileTone, string> = {
  brand: 'sticker-brand',
  cobalt: 'sticker-cobalt',
  sun: 'sticker-sun',
  success: 'sticker-success',
  warning: 'sticker-sun',
  danger: 'sticker-danger',
  neutral: 'sticker-surface',
}

const SIZE = {
  sm: { box: 'w-8 h-8 rounded-lg', icon: 16 },
  md: { box: 'w-10 h-10 rounded-xl', icon: 18 },
  lg: { box: 'w-12 h-12 rounded-xl', icon: 22 },
  xl: { box: 'w-16 h-16 rounded-2xl', icon: 28 },
}

interface Props {
  icon: LucideIcon
  tone?: IconTileTone
  size?: keyof typeof SIZE
  /** Versão sticker (borda ink + sombra dura). */
  sticker?: boolean
  className?: string
}

/** Tile de ícone (substitui o `rounded-xl bg-brand/10 border` repetido). */
export function IconTile({ icon: Icon, tone = 'brand', size = 'md', sticker = false, className }: Props) {
  const s = SIZE[size]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        s.box,
        sticker ? cn('sticker rounded-sticker', STICKER[tone]) : cn('border', SOFT[tone]),
        className
      )}
      aria-hidden="true"
    >
      <Icon size={s.icon} strokeWidth={sticker ? 2.5 : 2} />
    </span>
  )
}

export default IconTile
