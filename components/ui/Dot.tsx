import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

export type DotTone = 'success' | 'cobalt' | 'sun' | 'danger' | 'brand' | 'warning' | 'neutral'

const RGB: Record<DotTone, string> = {
  success: 'var(--success-rgb)',
  cobalt: 'var(--cobalt-rgb)',
  sun: 'var(--sun-rgb)',
  danger: 'var(--danger-rgb)',
  brand: 'var(--brand-rgb)',
  warning: 'var(--warning-rgb)',
  neutral: '122, 122, 122',
}

const SIZE = { 6: 'w-1.5 h-1.5', 8: 'w-2 h-2', 10: 'w-2.5 h-2.5' } as const

interface Props {
  tone?: DotTone
  /** Anel pulsante: só para estado realmente "ao vivo" (presença, aguardando). */
  pulse?: boolean
  size?: 6 | 8 | 10
  className?: string
  label?: string
}

/** Indicador de estado. Nunca decorativo: só quando o estado é real. */
export function Dot({ tone = 'success', pulse = false, size = 8, className, label }: Props) {
  const style = { '--dot-rgb': RGB[tone] } as CSSProperties
  return (
    <span
      className={cn(
        'inline-block shrink-0 rounded-full',
        pulse ? 'dot-live' : 'bg-[rgb(var(--dot-rgb))]',
        SIZE[size],
        className
      )}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}

export default Dot
