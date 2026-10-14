import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { STATUS_TONE_CLASSES, type StatusTone } from '@/lib/status-styles'
import { Dot, type DotTone } from './Dot'

export type BadgeTone = StatusTone

interface Props extends Omit<ComponentProps<'span'>, 'children'> {
  tone?: BadgeTone
  size?: 'sm' | 'md'
  /** Mono uppercase (labels técnicos, categorias). */
  mono?: boolean
  /** Dot de estado; 'pulse' só para estado ao vivo. */
  dot?: boolean | 'pulse'
  icon?: LucideIcon
  children: React.ReactNode
}

const SIZES = {
  sm: 'h-5 px-1.5 text-[11px] gap-1',
  md: 'h-6 px-2 text-xs gap-1.5',
}

const DOT_TONE: Record<BadgeTone, DotTone> = {
  brand: 'brand',
  cobalt: 'cobalt',
  sun: 'sun',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  neutral: 'neutral',
}

/** Etiqueta quadrada com borda fina. Para destaque forte use <Sticker>. */
export function Badge({ tone = 'neutral', size = 'md', mono, dot, icon: Icon, className, children, ...rest }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-sticker border font-semibold whitespace-nowrap leading-none',
        STATUS_TONE_CLASSES[tone],
        SIZES[size],
        mono && 'font-mono uppercase tracking-label font-semibold',
        className
      )}
      {...rest}
    >
      {dot && <Dot tone={DOT_TONE[tone]} pulse={dot === 'pulse'} size={6} />}
      {Icon && <Icon size={size === 'sm' ? 11 : 12} aria-hidden="true" />}
      {children}
    </span>
  )
}

export default Badge
