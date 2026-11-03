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

/* Grid uniforme: todos os cards alinhados no topo e com a mesma altura por fileira. */
const GRID = 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7'

function CardSkeleton() {
  return (
    <div className="w-full overflow-hidden border-2 border-ink bg-surface">
      <div className="flex h-9 items-center gap-1.5 border-b-2 border-ink bg-elevated px-4">
        <Skeleton className="h-2 w-24" />
      </div>
      <Skeleton className="aspect-[16/10] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton variant="text" lines={2} />
        <Skeleton className="mt-4 h-9 w-1/2" />
        <Skeleton className="h-9 w-full" />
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
      <div className="-mx-1 mb-10 flex items-center gap-3 overflow-x-auto px-1 pb-2 scrollbar-hide scroll-fade-x">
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
          className="press inline-flex h-10 shrink-0 items-center gap-2 border-2 border-ink bg-surface px-4 text-sm font-bold text-foreground shadow-sticker-sm transition-colors hover:bg-brand hover:text-on-brand"
        >
          <Image src="/images/whatsapp.png" alt="" width={16} height={16} className="shrink-0" />
          Não sei qual escolher
        </a>
        {!loading && (
          <span className="tech-index ml-auto hidden shrink-0 lg:inline-flex">
            {String(filtered.length).padStart(2, '0')} {filtered.length === 1 ? 'modelo' : 'modelos'}
          </span>
        )}
      </div>

      {error ? (
        <EmptyState icon={LayoutGrid} title="Não foi possível carregar os modelos" description={error} tone="danger" />
      ) : loading ? (
        <div className={GRID}>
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
        <div className={GRID}>
          {filtered.map((product, i) => (
            <ScrollReveal key={product.id} delay={((i % 3) + 1) as 1 | 2 | 3} className="flex">
              <ProductCard product={product} variant={mode} onDemo={setDemoProduct} onChoose={handleChoose} onDemoIntent={handleDemoIntent} />
            </ScrollReveal>
          ))}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <ScrollReveal className="mt-12">
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-2 border-ink bg-surface px-6 py-4">
            <span className="eyebrow">Todos os modelos incluem</span>
            {INCLUDED_IN_ALL.map((item) => (
              <span key={item} className="flex items-center gap-1.5 text-sm font-medium text-secondary">
                <Check size={13} strokeWidth={3} className="shrink-0 text-brand" aria-hidden="true" />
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
