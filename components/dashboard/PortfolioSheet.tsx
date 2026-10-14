'use client'

import { Globe, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Sheet } from '@/components/ui/Sheet'
import { Sticker } from '@/components/ui/Sticker'
import { DemoFrame } from '@/components/demos/DemoFrame'
import { IframePreview } from '@/components/product/IframePreview'
import { CATEGORY_META, inferCategory } from '@/lib/catalog'
import { DISCOUNT_PCT } from '@/lib/constants'
import { discounted, formatBRL } from '@/lib/pricing'
import type { Product } from '@/types'

interface Props {
  product: Product | null
  open: boolean
  isFirstPurchase: boolean
  onClose: () => void
  onAddToCart: (product: Product) => void
}

/** Demo interativa + exemplos reais (iframes) de um modelo, com o preço e o CTA no rodapé. */
export function PortfolioSheet({ product, open, isFirstPurchase, onClose, onAddToCart }: Props) {
  const demoKey = product ? CATEGORY_META[inferCategory(product.name)].demo : undefined
  const refs = product?.references ?? []

  return (
    <Sheet
      open={open && Boolean(product)}
      onClose={onClose}
      side="responsive"
      size="xl"
      title="Demo e exemplos"
      description={product?.name}
      footer={
        product && (
          <div className="flex w-full flex-wrap items-center justify-between gap-4">
            <div>
              <p className="type-label text-muted">A partir de</p>
              <div className="mt-0.5 flex flex-wrap items-center gap-2">
                <span className="font-display text-2xl font-bold tabular-nums text-foreground">
                  {formatBRL(isFirstPurchase ? discounted(product.price) : product.price)}
                </span>
                {isFirstPurchase && (
                  <>
                    <span className="text-sm text-muted line-through">{formatBRL(product.price)}</span>
                    <Sticker tone="sun" size="sm">
                      -{DISCOUNT_PCT}%
                    </Sticker>
                  </>
                )}
              </div>
            </div>
            <Button
              iconLeft={ShoppingCart}
              onClick={() => {
                onClose()
                onAddToCart(product)
              }}
            >
              Adicionar ao carrinho
            </Button>
          </div>
        )
      }
    >
      {product && (
        <div className="space-y-8 pt-2">
          {demoKey && (
            <section aria-label="Demo interativa">
              <p className="type-label mb-3 text-muted">Demo interativa</p>
              <DemoFrame demo={demoKey} variant="compact" />
            </section>
          )}

          <section aria-label="Exemplos de projetos">
            <p className="type-label mb-3 text-muted">
              Projetos entregues, {refs.length} {refs.length === 1 ? 'exemplo' : 'exemplos'}
            </p>
            {refs.length === 0 ? (
              <EmptyState icon={Globe} size="sm" title="Nenhum exemplo publicado ainda" description="Em breve adicionamos projetos entregues deste modelo." />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {refs.map((r) => (
                  <IframePreview key={r.url} url={r.url} title={r.title} height={180} />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </Sheet>
  )
}

export default PortfolioSheet
