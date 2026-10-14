import Link from 'next/link'
import { Loader2, type LucideIcon } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

/* Todo botão é um bloco: borda de 2px, sombra dura, levanta no hover e afunda no clique. */
const brutal =
  'border-2 border-ink shadow-sticker transition-[transform,box-shadow,background-color,color] motion-snappy hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-sticker-hover active:translate-x-1 active:translate-y-1 active:shadow-none active:duration-0'

const buttonVariants = cva(
  [
    'relative inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap select-none rounded-sticker',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    'disabled:opacity-50 disabled:saturate-50 disabled:pointer-events-none aria-busy:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary: cn(brutal, 'bg-brand text-on-brand'),
        secondary: cn(brutal, 'bg-surface text-foreground'),
        outline: cn(brutal, 'bg-transparent text-foreground hover:bg-ink hover:text-background'),
        danger: cn(brutal, 'bg-danger text-ink-fixed'),
        ghost: 'press text-secondary transition-colors hover:bg-ink/10 hover:text-foreground',
        sticker: 'sticker font-bold',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-11 px-6 text-sm',
        lg: 'h-12 px-8 text-base',
        xl: 'h-14 px-10 text-base',
        icon: 'h-10 w-10',
      },
      tone: {
        surface: 'sticker-surface',
        sun: 'sticker-sun',
        cobalt: 'sticker-cobalt',
        brand: 'sticker-brand',
        ink: 'sticker-ink',
      },
    },
    compoundVariants: [{ variant: 'sticker', size: 'icon', class: 'h-10 w-10' }],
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
 * Botão base v4 (brutal). `href` renderiza um Link com a mesma aparência (nunca
 * aninhar <Button> dentro de <Link>). `variant="sticker"` + `tone` para acentos.
 * `loading` preserva a largura e marca aria-busy.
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
        {IconLeft && <IconLeft size={iconSize} strokeWidth={2.5} aria-hidden="true" />}
        {children}
        {IconRight && <IconRight size={iconSize} strokeWidth={2.5} aria-hidden="true" />}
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
