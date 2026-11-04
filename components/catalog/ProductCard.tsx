'use client'

import { useId, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Check, ImageOff, Play, Plus } from 'lucide-react'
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

/**
 * Card único do catálogo (landing, /products e painel). Altura fixa por design:
 * título em 1 linha, descrição em 2 e preço sem quebra, para os cards de uma
 * fileira terem o mesmo tamanho. O resto (descrição completa, recursos, link de
 * detalhes) fica no painel "Ver mais", que abre sobre a imagem sem mexer no layout.
 */
export function ProductCard({ product, variant = 'landing', onDemo, onChoose, onDemoIntent, actions, showDiscount = true, className }: ProductCardProps) {
  const [expanded, setExpanded] = useState(false)
  const panelId = useId()
  const category = inferCategory(product.name)
  const meta = CATEGORY_META[category]
  const hasDemo = Boolean(meta.demo && onDemo)
  const priceShown = showDiscount ? discounted(product.price) : product.price
  const detailHref = variant === 'dashboard' ? null : `/products/${encodeURIComponent(product.slug)}`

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

      <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-ink bg-inset">
        <button
          type="button"
          onClick={() => (hasDemo ? onDemo?.(product) : undefined)}
          onPointerEnter={() => hasDemo && onDemoIntent?.(product)}
          onFocus={() => hasDemo && onDemoIntent?.(product)}
          disabled={!hasDemo}
          inert={expanded}
          className="absolute inset-0 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand disabled:cursor-default"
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
            <>
              <span className="pointer-events-none absolute inset-0 bg-overlay/0 transition-colors duration-300 group-hover:bg-overlay/30" />
              <span className="sticker sticker-surface sticker-sm pointer-events-none absolute bottom-3 right-3 gap-1.5">
                <Play size={11} strokeWidth={3} aria-hidden="true" />
                {CTA.demo}
              </span>
            </>
          )}
        </button>

        {expanded && (
          <div id={panelId} className="absolute inset-0 flex flex-col overflow-y-auto bg-surface p-4">
            <p className="type-body-sm text-secondary">{product.description}</p>
            <ul className="mt-3 space-y-1.5">
              {meta.features.map((feat) => (
                <li key={feat} className="flex items-start gap-1.5 text-xs leading-snug text-secondary">
                  <Check size={13} strokeWidth={3} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            {detailHref && (
              <Link
                href={detailHref}
                className="underline-sweep mt-auto inline-flex items-center gap-1 self-start pt-3 font-mono text-[11px] font-bold uppercase tracking-label text-brand-ink"
              >
                Saiba mais
                <ArrowRight size={12} strokeWidth={3} aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <Badge tone="neutral" size="sm" mono>
            {meta.label}
          </Badge>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            aria-controls={expanded ? panelId : undefined}
            className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-label text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Plus size={12} strokeWidth={3} className={cn('transition-transform duration-200', expanded && 'rotate-45')} aria-hidden="true" />
            {expanded ? 'Ver menos' : 'Ver mais'}
          </button>
        </div>

        <h3 className="line-clamp-1 font-display text-xl font-bold tracking-h3 text-foreground" title={product.name}>
          {detailHref ? (
            <Link href={detailHref} className="transition-colors hover:text-brand-ink">
              {product.name}
            </Link>
          ) : (
            product.name
          )}
        </h3>
        <p className="type-body-sm mt-1.5 line-clamp-2 min-h-[2lh] text-muted">{product.description}</p>

        <div className="flex-1" />

        {/* Desconto junto do preço (fora da imagem, para não cobrir a captura do site) */}
        <div className="mt-4 border-t-2 border-ink pt-4">
          <div className="flex min-h-6 items-center justify-between gap-2">
            <p className="type-label text-muted">A partir de</p>
            {showDiscount && (
              <Sticker tone="brand" size="sm" className="shrink-0">
                -{DISCOUNT_PCT}% na 1ª compra
              </Sticker>
            )}
          </div>
          <div className="mt-1.5 flex items-baseline gap-2 whitespace-nowrap">
            <span className="font-display text-3xl font-bold tabular-nums tracking-h2 text-foreground">{formatBRL(priceShown)}</span>
            {showDiscount && <span className="min-w-0 truncate font-mono text-[11px] text-muted line-through">{formatBRL(product.price)}</span>}
          </div>
          <p className="type-small mt-1 truncate font-mono text-muted">
            ou {MAX_INSTALLMENTS}x de {formatBRL(installment(priceShown))} sem juros
          </p>
        </div>

        {actions ?? (
          <Button size="sm" className="mt-4 w-full" onClick={() => onChoose?.(product)}>
            {CTA.escolher}
          </Button>
        )}
      </div>
    </article>
  )
}

export default ProductCard
