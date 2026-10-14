import type { ComponentProps, ElementType, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { IconTile, type IconTileTone } from './IconTile'

export type CardVariant = 'bento' | 'panel' | 'inset' | 'inverted' | 'brand'
export type CardAccent = 'brand' | 'cobalt' | 'sun' | 'success' | 'danger'

const VARIANT: Record<CardVariant, string> = {
  /** Card canônico: 2px de tinta, sombra dura, levanta no hover. */
  bento: 'bento-card',
  /** Painel estrutural: sombra maior, sem hover. */
  panel: 'panel overflow-hidden',
  /** Bloco rebaixado, sem sombra. */
  inset: 'bg-inset border-2 border-ink overflow-hidden',
  /** Tinta como fundo (preto no claro, branco no escuro); tokens invertidos por dentro. */
  inverted: 'inverted overflow-hidden',
  /** Laranja chapado com texto e tinta pretos por dentro. */
  brand: 'brand-block overflow-hidden',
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
  /** Faixa de 4px no topo. Uma cor de acento por componente. */
  accent?: CardAccent
  /** Slot absoluto no canto superior direito (sticker/badge). */
  badge?: ReactNode
  /** Índice técnico no canto ("01"). */
  index?: string
  /** Press no card inteiro clicável. */
  interactive?: boolean
  padding?: keyof typeof PADDING
  as?: ElementType
  children: ReactNode
}

/** Card canônico v4. `bento` por padrão; `inverted`/`brand` para blocos de destaque. */
export function Card({
  variant = 'bento',
  accent,
  badge,
  index,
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
        'group/card relative',
        VARIANT[variant],
        accent && cn('before:absolute before:inset-x-0 before:top-0 before:h-1 before:content-[""]', ACCENT[accent]),
        interactive && 'press cursor-pointer',
        PADDING[padding],
        className
      )}
      data-badge={badge ? '' : undefined}
      {...rest}
    >
      {index && !badge && (
        <span className="tech-index absolute right-5 top-5 z-(--z-raised)" aria-hidden="true">
          {index}
        </span>
      )}
      {badge && <div className="absolute right-3 top-3 z-(--z-raised)">{badge}</div>}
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
    <div className={cn('flex items-start gap-3 group-data-badge/card:pr-16', className)}>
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
