'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Images, Play } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Sticker } from '@/components/ui/Sticker'
import { Tabs } from '@/components/ui/Tabs'
import { CATEGORY_META, inferCategory } from '@/lib/catalog'
import { DISCOUNT_PCT } from '@/lib/constants'
import { CTA } from '@/lib/cta'
import { discounted, formatBRL } from '@/lib/pricing'
import type { Product } from '@/types'
import { DemoFrame } from './DemoFrame'

interface Props {
  open: boolean
  product: Product | null
  onClose: () => void
  onChoose: (product: Product) => void
}

type View = 'demo' | 'images'

/** Modal "Ver demo": demo interativo (ou só imagens) + rodapé com preço e CTA. */
export function DemoModal({ open, product, onClose, onChoose }: Props) {
  const [view, setView] = useState<View>('demo')
  const category = product ? inferCategory(product.name) : 'outros'
  const meta = CATEGORY_META[category]
  const hasDemo = Boolean(meta.demo)
  const hasImages = Boolean(product?.images?.length)
  const current: View = hasDemo ? view : 'images'

  return (
    <Modal
      open={open && Boolean(product)}
      onClose={onClose}
      size="full"
      flush
      title={product?.name}
      description={meta.label}
      footer={
        product && (
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-display text-xl font-bold tabular-nums text-foreground">{formatBRL(discounted(product.price))}</span>
              <Sticker tone="sun" size="sm">
                -{DISCOUNT_PCT}% na 1ª compra
              </Sticker>
              <span className="text-xs text-muted">antes {formatBRL(product.price)}</span>
            </div>
            <Button size="lg" className="cta-glow" onClick={() => onChoose(product)}>
              {CTA.escolher}
            </Button>
          </div>
        )
      }
    >
      {product && (
        <div className="flex min-w-0 flex-col gap-4 px-6 pb-6">
          {hasDemo && hasImages && (
            <Tabs
              value={current}
              onChange={setView}
              variant="pill"
              size="sm"
              aria-label="Visualização"
              className="w-fit"
              items={[
                { value: 'demo', label: 'Demo', icon: Play },
                { value: 'images', label: 'Imagens', icon: Images },
              ]}
            />
          )}
          {current === 'demo' && meta.demo ? (
            <DemoFrame demo={meta.demo} variant="modal" />
          ) : (
            <div className="space-y-3">
              {product.images.map((src, i) => (
                <div key={src} className="relative overflow-hidden rounded-2xl border border-border bg-inset">
                  <Image src={src} alt={`${product.name}, tela ${i + 1}`} width={1280} height={800} sizes="(min-width: 1200px) 1100px, 96vw" className="h-auto w-full" />
                </div>
              ))}
              {!hasImages && (
                <div className="flex items-center justify-center rounded-2xl border border-dashed border-border py-16">
                  <Badge tone="neutral">Imagens em breve</Badge>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}

export default DemoModal
