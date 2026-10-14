import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export type IconTileTone = 'brand' | 'cobalt' | 'sun' | 'success' | 'warning' | 'danger' | 'neutral' | 'ink'

/* Cores chapadas com borda de tinta: o tile é um pequeno bloco brutal. */
const FILL: Record<IconTileTone, string> = {
  brand: 'bg-brand text-on-brand',
  cobalt: 'bg-cobalt-fill text-on-cobalt',
  sun: 'bg-sun text-ink-fixed',
  success: 'bg-success text-ink-fixed',
  warning: 'bg-warning text-ink-fixed',
  danger: 'bg-danger text-ink-fixed',
  neutral: 'bg-surface text-foreground',
  ink: 'bg-ink text-background',
}

const SIZE = {
  sm: { box: 'w-8 h-8', icon: 16 },
  md: { box: 'w-10 h-10', icon: 18 },
  lg: { box: 'w-12 h-12', icon: 22 },
  xl: { box: 'w-16 h-16', icon: 28 },
}

interface Props {
  icon: LucideIcon
  tone?: IconTileTone
  size?: keyof typeof SIZE
  /** Com sombra dura (sticker). */
  sticker?: boolean
  className?: string
}

/** Tile de ícone: bloco chapado com borda de 2px; `sticker` adiciona a sombra dura. */
export function IconTile({ icon: Icon, tone = 'brand', size = 'md', sticker = false, className }: Props) {
  const s = SIZE[size]
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-sticker border-2 border-ink', s.box, FILL[tone], sticker && 'shadow-sticker', className)}
      aria-hidden="true"
    >
      <Icon size={s.icon} strokeWidth={2.5} />
    </span>
  )
}

export default IconTile
