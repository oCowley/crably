import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ElementType } from 'react'
import { cn } from '@/lib/cn'

export type StickerTone = 'surface' | 'sun' | 'cobalt' | 'brand' | 'ink' | 'success' | 'danger'
export type StickerSize = 'sm' | 'md' | 'lg' | 'xl'
export type StickerTilt = -2 | -1 | 0 | 1 | 2

const TONE: Record<StickerTone, string> = {
  surface: 'sticker-surface',
  sun: 'sticker-sun',
  cobalt: 'sticker-cobalt',
  brand: 'sticker-brand',
  ink: 'sticker-ink',
  success: 'sticker-success',
  danger: 'sticker-danger',
}

const SIZE: Record<StickerSize, string> = {
  sm: 'sticker-sm',
  md: 'sticker-md',
  lg: 'sticker-lg',
  xl: 'sticker-xl',
}

const TILT: Record<StickerTilt, string> = {
  [-2]: 'tilt-l',
  [-1]: '[rotate:-1deg]',
  0: '',
  1: '[rotate:1deg]',
  2: 'tilt-r',
}

interface Props extends Omit<ComponentProps<'span'>, 'children'> {
  tone?: StickerTone
  size?: StickerSize
  /** Inclinação. Máximo um sticker inclinado por região. */
  tilt?: StickerTilt
  icon?: LucideIcon
  as?: ElementType
  children: React.ReactNode
}

/**
 * Sticker neo-brutal: borda ink, sombra dura, cor chapada. Para chips de
 * desconto, tags de preço, números de KPI, callouts. Não usar em chrome
 * estrutural (header, sidebar, modal).
 */
export function Sticker({ tone = 'surface', size = 'md', tilt = 0, icon: Icon, as, className, children, ...rest }: Props) {
  const Comp = (as ?? 'span') as ElementType
  const iconSize = size === 'sm' ? 12 : size === 'md' ? 14 : 16
  return (
    <Comp className={cn('sticker', TONE[tone], SIZE[size], TILT[tilt], className)} {...rest}>
      {Icon && <Icon size={iconSize} strokeWidth={2.5} aria-hidden="true" />}
      {children}
    </Comp>
  )
}

export default Sticker
