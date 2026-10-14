'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Check, ImageOff, Play } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { CATEGORY_META, inferCategory } from '@/lib/catalog'
import { DISCOUNT_PCT, MAX_INSTALLMENTS } from '@/lib/constants'
import { CTA } from '@/lib/cta'
import { discounted, formatBRL, installment } from '@/lib/pricing'
import { cn } from '@/lib/cn'
import type { Product } from '@/types'

export interface ProductCardProps {
  product: Product
  /** landing/catalog: vitrine pública. dashboard: área logada (sem link de detalhes). */
  variant?: 'landing' | 'catalog' | 'dashboard'
  onDemo?: (product: Product) => void
  onChoose?: (product: Product) => void
  /** Pré-aquece o chunk do demo (pointerenter/focus do botão). */
  onDemoIntent?: (product: Product) => void
  /** Slot de ações no rodapé (dashboard). Substitui os botões padrão. */
  actions?: React.ReactNode
  /** Mostra o preço com o desconto da 1ª compra (público: sempre; painel: só quando elegível). */
  showDiscount?: boolean
  className?: string
}

/** Card único do catálogo (landing, /products e painel): janela de 2px, preço enorme, sticker de desconto. */
export function ProductCard({ product, variant = 'landing', onDemo, onChoose, onDemoIntent, actions, showDiscount = true, className }: ProductCardProps) {
  const category = inferCategory(product.name)
  const meta = CATEGORY_META[category]
  const hasDemo = Boolean(meta.demo && onDemo)
  const priceShown = showDiscount ? discounted(product.price) : product.price
  const detailHref = `/products/${encodeURIComponent(product.slug)}`

  return (
    <article className={cn('group flex w-full flex-col bento-card', className)}>
      <div className="hud-bar h-9 gap-2 px-4">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 border-2 border-ink bg-brand" />
          <span className="h-2 w-2 border-2 border-ink" />
          <span className="h-2 w-2 border-2 border-ink" />
        </span>
        <span className="truncate font-mono text-[10px] uppercase tracking-label text-muted">{product.slug}</span>
        {meta.featured && (
          <span className="ml-auto font-mono text-[10px] font-bold uppercase tracking-label text-brand-ink" aria-hidden="true">
            {'// destaque'}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => (hasDemo ? onDemo?.(product) : undefined)}
        onPointerEnter={() => hasDemo && onDemoIntent?.(product)}
        onFocus={() => hasDemo && onDemoIntent?.(product)}
        disabled={!hasDemo}
        className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-ink bg-inset text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand disabled:cursor-default"
        aria-label={hasDemo ? `${CTA.demo}: ${product.name}` : undefined}
      >
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition-[object-position] duration-[3s] ease-in-out sm:group-hover:object-bottom"
          />
        ) : (
          <div className="hatch absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
            <ImageOff size={22} aria-hidden="true" />
            <span className="type-small font-mono">Imagem em breve</span>
          </div>
        )}
        {hasDemo && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-overlay/0 opacity-0 transition-[opacity,background-color] duration-300 group-hover:bg-overlay/50 group-hover:opacity-100">
            <span className="sticker sticker-brand sticker-md gap-2">
              <Play size={14} strokeWidth={2.5} aria-hidden="true" />
              {CTA.demo}
            </span>
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <Badge tone="neutral" size="sm" mono>
            {meta.label}
          </Badge>
          {variant !== 'dashboard' && (
            <Link href={detailHref} className="underline-sweep ml-auto font-mono text-[11px] font-bold uppercase tracking-label text-brand-ink">
              Detalhes
            </Link>
          )}
        </div>

        <h3 className="font-display text-xl font-bold tracking-h3 text-foreground">{product.name}</h3>
        <p className="type-body-sm mt-1.5 line-clamp-2 text-muted">{product.description}</p>

        <ul className="mt-4 space-y-1.5">
          {meta.features.map((feat) => (
            <li key={feat} className="flex items-start gap-1.5 text-xs leading-snug text-secondary">
              <Check size={13} strokeWidth={3} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <div className="flex-1" />

        <div className="mt-5 border-t-2 border-ink pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="type-label text-muted">A partir de</p>
            {showDiscount && <p className="font-mono text-[11px] text-muted line-through">{formatBRL(product.price)}</p>}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <span className="font-display text-3xl font-bold tabular-nums tracking-h2 text-foreground">{formatBRL(priceShown)}</span>
            {showDiscount && (
              <Sticker tone="brand" size="sm">
                -{DISCOUNT_PCT}% na 1ª compra
              </Sticker>
            )}
          </div>
          <p className="type-small mt-1.5 font-mono text-muted">
            ou {MAX_INSTALLMENTS}x de {formatBRL(installment(priceShown))} sem juros
          </p>
        </div>

        {actions ?? (
          <div className={cn('mt-4 grid gap-2', hasDemo ? 'grid-cols-2' : 'grid-cols-1')}>
            {hasDemo && (
              <Button
                size="sm"
                variant="secondary"
                iconLeft={Play}
                onClick={() => onDemo?.(product)}
                onPointerEnter={() => onDemoIntent?.(product)}
                onFocus={() => onDemoIntent?.(product)}
              >
                {CTA.demo}
              </Button>
            )}
            <Button size="sm" onClick={() => onChoose?.(product)}>
              {CTA.escolher}
            </Button>
          </div>
        )}
      </div>
    </article>
  )
}

export default ProductCard
