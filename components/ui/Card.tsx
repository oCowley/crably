import type { ComponentProps, ElementType, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { IconTile, type IconTileTone } from './IconTile'

export type CardVariant = 'bento' | 'glass' | 'inset'
export type CardAccent = 'brand' | 'cobalt' | 'sun' | 'success' | 'danger'

const VARIANT: Record<CardVariant, string> = {
  bento: 'bento-card',
  glass: 'glass-2 rounded-2xl overflow-hidden',
  inset: 'bg-inset border border-border rounded-2xl overflow-hidden',
}

const ACCENT: Record<CardAccent, string> = {
  brand: 'before:bg-brand',
  cobalt: 'before:bg-cobalt-fill',
  sun: 'before:bg-sun',
  success: 'before:bg-success',
  danger: 'before:bg-danger',
}

const PADDING = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' }

interface Props extends Omit<ComponentProps<'div'>, 'children'> {
  variant?: CardVariant
  /** Faixa de 3px no topo. Uma cor de acento por componente. */
  accent?: CardAccent
  /** Slot absoluto no canto superior direito (sticker/badge). */
  badge?: ReactNode
  /** Spotlight que segue o ponteiro (precisa do SpotlightTracker no layout). */
  spotlight?: boolean
  /** Hover lift + press. Use quando o card inteiro é clicável. */
  interactive?: boolean
  padding?: keyof typeof PADDING
  as?: ElementType
  children: ReactNode
}

/** Card canônico v3. `bento` por padrão; `glass` só para superfícies flutuantes. */
export function Card({
  variant = 'bento',
  accent,
  badge,
  spotlight = false,
  interactive = false,
  padding = 'md',
  as,
  className,
  children,
  ...rest
}: Props) {
  const Comp = (as ?? 'div') as ElementType
  return (
    <Comp
      className={cn(
        'relative',
        VARIANT[variant],
        accent && cn('before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:content-[""]', ACCENT[accent]),
        spotlight && 'card-spotlight',
        interactive && 'press cursor-pointer',
        PADDING[padding],
        className
      )}
      data-spotlight={spotlight ? '' : undefined}
      {...rest}
    >
      {badge && <div className="absolute top-3 right-3 z-(--z-raised)">{badge}</div>}
      {children}
    </Comp>
  )
}

interface HeaderProps {
  icon?: LucideIcon
  iconTone?: IconTileTone
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}

export function CardHeader({ icon, iconTone = 'brand', title, description, action, className }: HeaderProps) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      {icon && <IconTile icon={icon} tone={iconTone} />}
      <div className="min-w-0 flex-1">
        <h3 className="type-title text-foreground">{title}</h3>
        {description && <p className="type-body-sm text-muted mt-0.5">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export default Card
