'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useCallback, useMemo, useState } from 'react'
import { Check, LayoutGrid } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { EmptyState } from '@/components/ui/EmptyState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Tabs } from '@/components/ui/Tabs'
import { useAuth } from '@/contexts/AuthContext'
import { CATEGORY_META, FILTER_CATEGORIES, INCLUDED_IN_ALL, WHATSAPP_HELP_URL, inferCategory, type Category } from '@/lib/catalog'
import { preloadDemo } from '@/components/demos/registry'
import type { Product } from '@/types'
import { ProductCard } from './ProductCard'
import { useProducts } from './useProducts'

/* Modais carregados sob demanda: o motion não entra no JS inicial da landing. */
const DemoModal = dynamic(() => import('@/components/demos/DemoModal'), { ssr: false })
const AuthModal = dynamic(() => import('@/components/auth/AuthModal'), { ssr: false })

type Filter = Category | 'todos'

interface Props {
  mode?: 'landing' | 'catalog'
}

function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex h-8 items-center gap-1.5 border-b border-border bg-elevated px-4">
        <Skeleton className="h-2 w-24" />
      </div>
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton variant="text" lines={2} />
        <Skeleton className="mt-4 h-9 w-full" />
      </div>
    </div>
  )
}

/** Vitrine de modelos (landing e /products): filtro, cards, demo e fluxo de contratação. */
export function CatalogGrid({ mode = 'landing' }: Props) {
  const router = useRouter()
  const { user } = useAuth()
  const { products, loading, error } = useProducts()
  const [filter, setFilter] = useState<Filter>('todos')
  const [demoProduct, setDemoProduct] = useState<Product | null>(null)
  const [authProduct, setAuthProduct] = useState<Product | null>(null)

  const sorted = useMemo(
    () =>
      [...products].sort((a, b) => {
        const af = CATEGORY_META[inferCategory(a.name)].featured ? 0 : 1
        const bf = CATEGORY_META[inferCategory(b.name)].featured ? 0 : 1
        return af - bf
      }),
    [products]
  )
  const filtered = filter === 'todos' ? sorted : sorted.filter((p) => inferCategory(p.name) === filter)

  const handleChoose = useCallback(
    (product: Product) => {
      setDemoProduct(null)
      if (user) {
        router.push(`/dashboard/contratar?produto=${encodeURIComponent(product.slug)}`)
        return
      }
      setAuthProduct(product)
    },
    [router, user]
  )

  const handleDemoIntent = useCallback((product: Product) => {
    const demo = CATEGORY_META[inferCategory(product.name)].demo
    if (demo) preloadDemo(demo)
  }, [])

  return (
    <>
      <div className="mb-8 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide scroll-fade-x -mx-1 px-1">
        <Tabs
          value={filter}
          onChange={setFilter}
          variant="pill"
          size="sm"
          aria-label="Filtrar por tipo de site"
          items={FILTER_CATEGORIES.map((c) => ({ value: c.value, label: c.label }))}
          className="shrink-0"
        />
        <a
          href={WHATSAPP_HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="press inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-brand-ink transition-colors hover:border-brand/30"
        >
          <Image src="/images/whatsapp.png" alt="" width={16} height={16} className="shrink-0" />
          Não sei qual escolher
        </a>
        {!loading && (
          <span className="ml-auto hidden shrink-0 font-mono text-xs uppercase tracking-mono text-muted lg:block">
            {String(filtered.length).padStart(2, '0')} {filtered.length === 1 ? 'modelo' : 'modelos'}
          </span>
        )}
      </div>

      {error ? (
        <EmptyState icon={LayoutGrid} title="Não foi possível carregar os modelos" description={error} tone="danger" />
      ) : loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: mode === 'catalog' ? 6 : 3 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Nenhum modelo nesta categoria ainda"
          description="Escolha outra categoria ou fale com a gente para montar o site ideal."
          tone="sun"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filtered.map((product, i) => (
            <ScrollReveal key={product.id} delay={((i % 3) + 1) as 1 | 2 | 3} className="flex">
              <ProductCard
                product={product}
                variant={mode}
                onDemo={setDemoProduct}
                onChoose={handleChoose}
                onDemoIntent={handleDemoIntent}
              />
            </ScrollReveal>
          ))}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <ScrollReveal className="mt-10">
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5 rounded-2xl border border-border-subtle bg-surface/50 px-6 py-4">
            <span className="type-label text-muted">Todos os modelos incluem</span>
            {INCLUDED_IN_ALL.map((item) => (
              <span key={item} className="flex items-center gap-1.5 text-xs text-secondary">
                <Check size={12} className="shrink-0 text-brand" aria-hidden="true" />
                {item}
              </span>
            ))}
          </div>
        </ScrollReveal>
      )}

      <DemoModal open={demoProduct !== null} product={demoProduct} onClose={() => setDemoProduct(null)} onChoose={handleChoose} />

      {authProduct && (
        <AuthModal
          initialMode="register"
          subtitle={`Crie sua conta ou entre para contratar "${authProduct.name}".`}
          onClose={() => setAuthProduct(null)}
          onSuccess={({ isStaff }) => {
            router.push(isStaff ? '/admin' : `/dashboard/contratar?produto=${encodeURIComponent(authProduct.slug)}`)
          }}
        />
      )}
    </>
  )
}

export default CatalogGrid
