'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Check, ExternalLink, Images, Play, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { Tabs } from '@/components/ui/Tabs'
import { DemoFrame } from '@/components/demos/DemoFrame'
import { useAuth } from '@/contexts/AuthContext'
import { INCLUDED_IN_ALL, type DemoKey } from '@/lib/catalog'
import { DISCOUNT_PCT, MAX_INSTALLMENTS } from '@/lib/constants'
import { CTA } from '@/lib/cta'
import { discounted, formatBRL, installment } from '@/lib/pricing'
import { cn } from '@/lib/cn'
import type { Product } from '@/types'

const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false })

interface Props {
  product: Product
  demo?: DemoKey
  categoryLabel: string
  features: string[]
}

type View = 'demo' | 'images'

function Gallery({ product }: { product: Product }) {
  const [index, setIndex] = useState(0)
  const images = product.images ?? []
  if (images.length === 0) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-border bg-inset">
        <Badge tone="neutral">Imagens em breve</Badge>
      </div>
    )
  }
  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-inset">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt={`${product.name}, tela ${i + 1}`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            priority={i === 0}
            className={cn('object-cover object-top transition-opacity motion-smooth', i === index ? 'opacity-100' : 'opacity-0')}
          />
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              aria-label={`Ver tela ${i + 1}`}
              className={cn(
                'press relative aspect-video overflow-hidden rounded-xl border transition-colors',
                i === index ? 'border-brand ring-2 ring-brand/30' : 'border-border hover:border-border-strong'
              )}
            >
              <Image src={src} alt="" fill sizes="120px" className="object-cover object-top" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function ProductDetail({ product, demo, categoryLabel, features }: Props) {
  const router = useRouter()
  const { user } = useAuth()
  const [view, setView] = useState<View>(demo ? 'demo' : 'images')
  const [authOpen, setAuthOpen] = useState(false)

  const contratarUrl = `/dashboard/contratar?produto=${encodeURIComponent(product.slug)}`
  const priceOff = discounted(product.price)

  function handleBuy() {
    if (user) {
      router.push(contratarUrl)
      return
    }
    setAuthOpen(true)
  }

  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 sm:pb-32 sm:pt-32">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-8 flex items-center gap-2 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/products" className="transition-colors hover:text-foreground">
            Modelos
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="min-w-0 lg:sticky lg:top-28">
            {demo && product.images.length > 0 && (
              <Tabs
                value={view}
                onChange={setView}
                variant="pill"
                size="sm"
                aria-label="Visualização do modelo"
                className="mb-4 w-fit"
                items={[
                  { value: 'demo', label: 'Demo interativa', icon: Play },
                  { value: 'images', label: 'Imagens', icon: Images },
                ]}
              />
            )}
            {demo && view === 'demo' ? <DemoFrame demo={demo} variant="inline" /> : <Gallery product={product} />}
          </div>

          <div>
            <Badge tone="neutral" mono className="mb-4">
              {categoryLabel}
            </Badge>
            <h1 className="type-h1 text-foreground">{product.name}</h1>
            <p className="type-body mt-4 text-secondary">{product.description}</p>

            <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[...features, ...INCLUDED_IN_ALL].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-secondary">
                  <Check size={15} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="glass-1 mt-8 rounded-2xl p-6">
              <p className="type-label text-muted">Preço fixo</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="font-display text-4xl font-bold tabular-nums tracking-h1 text-foreground">{formatBRL(priceOff)}</span>
                <Sticker tone="sun" size="sm" tilt={-2}>
                  -{DISCOUNT_PCT}% na 1ª compra
                </Sticker>
              </div>
              <p className="type-small mt-2 text-muted">
                antes {formatBRL(product.price)}. Ou {MAX_INSTALLMENTS}x de {formatBRL(installment(priceOff))} sem juros.
              </p>
              <Button size="lg" className="cta-glow mt-6 w-full" onClick={handleBuy}>
                {CTA.escolher}
              </Button>
              <p className="type-small mt-4 flex items-center justify-center gap-1.5 text-muted">
                <ShieldCheck size={13} aria-hidden="true" />
                Pagamento seguro via Asaas: PIX com confirmação imediata ou cartão em até {MAX_INSTALLMENTS}x.
              </p>
            </div>

            {product.references && product.references.length > 0 && (
              <div className="mt-8">
                <h2 className="type-label mb-3 text-muted">Referências</h2>
                <ul className="space-y-2">
                  {product.references.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-brand-ink hover:underline"
                      >
                        <ExternalLink size={14} aria-hidden="true" />
                        {ref.title || ref.url}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {authOpen && (
        <AuthModal
          initialMode="register"
          subtitle={`Crie sua conta ou entre para contratar "${product.name}".`}
          onClose={() => setAuthOpen(false)}
          onSuccess={({ isStaff }) => router.push(isStaff ? '/admin' : contratarUrl)}
        />
      )}
    </div>
  )
}

export default ProductDetail
