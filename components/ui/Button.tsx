import Link from 'next/link'
import { Loader2, type LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

const buttonVariants = cva(
  [
    'press relative inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap select-none',
    'transition-[color,background-color,border-color,box-shadow] duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:opacity-50 disabled:saturate-50 disabled:pointer-events-none aria-busy:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary:
          'btn-sheen text-on-brand bg-linear-to-b from-brand-light via-brand via-55% to-brand-hover [box-shadow:inset_0_1px_0_rgba(255,255,255,0.25),var(--glow-sm)] hover:[box-shadow:inset_0_1px_0_rgba(255,255,255,0.25),var(--glow-md)]',
        secondary:
          'bg-elevated text-foreground border border-border hover:border-brand/30 hover:shadow-glow-xs',
        ghost: 'text-secondary hover:text-foreground hover:bg-foreground/5',
        outline: 'btn-gradient-border text-foreground hover:text-brand-ink',
        danger: 'bg-danger/10 text-danger border border-danger/25 hover:bg-danger hover:text-paper-fixed',
        sticker: 'sticker font-bold',
      },
      size: {
        sm: 'h-9 px-4 text-sm rounded-xl',
        md: 'h-11 px-6 text-sm rounded-xl',
        lg: 'h-12 px-8 text-base rounded-xl',
        xl: 'h-14 px-10 text-base rounded-2xl',
        icon: 'h-10 w-10 rounded-xl',
      },
      tone: {
        surface: 'sticker-surface',
        sun: 'sticker-sun',
        cobalt: 'sticker-cobalt',
        brand: 'sticker-brand',
        ink: 'sticker-ink',
      },
    },
    compoundVariants: [
      { variant: 'sticker', class: 'rounded-sticker' },
      { variant: 'sticker', size: 'icon', class: 'h-10 w-10' },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

type Variants = VariantProps<typeof buttonVariants>

interface CommonProps extends Variants {
  loading?: boolean
  iconLeft?: LucideIcon
  iconRight?: LucideIcon
  className?: string
  children?: ReactNode
}

type ButtonAsButton = CommonProps &
  Omit<ComponentProps<'button'>, 'className' | 'children'> & { href?: undefined; external?: undefined }

type ButtonAsLink = CommonProps &
  Omit<ComponentProps<typeof Link>, 'className' | 'children' | 'href'> & { href: string; external?: boolean }

export type ButtonProps = ButtonAsButton | ButtonAsLink

const ICON_SIZE: Record<NonNullable<Variants['size']>, number> = { sm: 15, md: 16, lg: 18, xl: 18, icon: 18 }

/**
 * Botão base v3. `href` renderiza um Link com a mesma aparência (nunca aninhar
 * <Button> dentro de <Link>). `variant="sticker"` + `tone` para acentos
 * neo-brutais. `loading` preserva a largura e marca aria-busy.
 */
export function Button(props: ButtonProps) {
  const {
    variant,
    size,
    tone,
    loading = false,
    iconLeft: IconLeft,
    iconRight: IconRight,
    className,
    children,
    ...rest
  } = props

  const classes = cn(buttonVariants({ variant, size, tone }), className)
  const iconSize = ICON_SIZE[size ?? 'md']

  const content = (
    <>
      <span className={cn('inline-flex items-center justify-center gap-2', loading && 'invisible')}>
        {IconLeft && <IconLeft size={iconSize} aria-hidden="true" />}
        {children}
        {IconRight && <IconRight size={iconSize} aria-hidden="true" />}
      </span>
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <Loader2 size={iconSize} className="animate-spin" />
        </span>
      )}
    </>
  )

  if ('href' in rest && typeof rest.href === 'string') {
    const { href, external, ...linkProps } = rest as ButtonAsLink
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          aria-busy={loading || undefined}
          {...(linkProps as ComponentProps<'a'>)}
        >
          {content}
        </a>
      )
    }
    return (
      <Link href={href} className={classes} aria-busy={loading || undefined} {...linkProps}>
        {content}
      </Link>
    )
  }

  const { type = 'button', disabled, ...buttonProps } = rest as ButtonAsButton
  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...buttonProps}
    >
      {content}
    </button>
  )
}

export { buttonVariants }
export default Button
