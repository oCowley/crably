'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { Eye, ShoppingBag, ShoppingCart, Sparkles, X } from 'lucide-react'
import { db } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconTile } from '@/components/ui/IconTile'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sticker } from '@/components/ui/Sticker'
import { useToast } from '@/components/ui/Toast'
import { ProductCard } from '@/components/catalog/ProductCard'
import { useProducts } from '@/components/catalog/useProducts'
import { PortfolioSheet } from '@/components/dashboard/PortfolioSheet'
import ConfigurarPedidoModal, { type ConfirmData } from '@/components/dashboard/ConfigurarPedidoModal'
import { CATEGORY_META, inferCategory } from '@/lib/catalog'
import { DISCOUNT_PCT } from '@/lib/constants'
import { usedFirstPurchase } from '@/lib/order-status'
import { cn } from '@/lib/cn'
import type { Product } from '@/types'

const BANNER_KEY = 'crably_banner_primeira_compra'

function subscribeStorage(cb: () => void) {
  window.addEventListener('storage', cb)
  return () => window.removeEventListener('storage', cb)
}
function readBannerDismissed() {
  try {
    return localStorage.getItem(BANNER_KEY) === 'fechado'
  } catch {
    return false
  }
}

export default function ContratarPage() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const { toast } = useToast()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { products, loading, error } = useProducts()

  const [isFirstPurchase, setIsFirstPurchase] = useState(false)
  const storedDismissed = useSyncExternalStore(subscribeStorage, readBannerDismissed, () => false)
  const [dismissedNow, setDismissedNow] = useState(false)
  const bannerDismissed = storedDismissed || dismissedNow

  const [portfolio, setPortfolio] = useState<Product | null>(null)
  const [portfolioOpen, setPortfolioOpen] = useState(false)
  const [configuring, setConfiguring] = useState<Product | null>(null)
  const [configOpen, setConfigOpen] = useState(false)

  const uid = user?.uid

  // Pedidos não pagos (checkout abandonado) não consomem o desconto de primeira compra
  useEffect(() => {
    if (!uid) return
    getDocs(query(collection(db, 'orders'), where('userId', '==', uid))).then((snap) => {
      setIsFirstPurchase(!snap.docs.some((d) => usedFirstPurchase(d.data())))
    })
  }, [uid])

  // Produto pré-selecionado via ?produto=<slug> (vindo do fluxo de cadastro/login)
  const slugParam = searchParams.get('produto')
  const [handledSlug, setHandledSlug] = useState<string | null>(null)
  if (slugParam && slugParam !== handledSlug && products.length > 0) {
    setHandledSlug(slugParam)
    const preselected = products.find((p) => p.slug === slugParam)
    if (preselected) {
      setConfiguring(preselected)
      setConfigOpen(true)
    }
  }

  function dismissBanner() {
    setDismissedNow(true)
    try {
      localStorage.setItem(BANNER_KEY, 'fechado')
    } catch {
      /* storage indisponível */
    }
  }

  function openPortfolio(product: Product) {
    setPortfolio(product)
    setPortfolioOpen(true)
  }

  function openConfig(product: Product) {
    setConfiguring(product)
    setConfigOpen(true)
  }

  function handleConfirm(data: ConfirmData) {
    if (!configuring) return
    addItem({
      productName: configuring.name,
      productType: configuring.id,
      projectName: data.projectName,
      briefing: data.briefing,
      reference: data.reference,
      prazo: data.prazo,
      basePrice: configuring.price / 100,
      finalPrice: data.finalPrice,
      extraMeeting: data.extraMeeting,
      selectedAddons: data.selectedAddons,
    })
    setConfigOpen(false)
    toast({
      tone: 'success',
      title: 'Adicionado ao carrinho',
      description: configuring.name,
      action: { label: 'Ver carrinho', onClick: () => router.push('/dashboard/carrinho') },
    })
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Contratar site" description="Escolha o modelo ideal e configure seu pedido." />

      {isFirstPurchase && !bannerDismissed && (
        <div className="relative flex flex-wrap items-center gap-4 rounded-2xl border border-sun/40 bg-sun/10 p-4 pr-12 sm:p-5 sm:pr-14" role="status">
          <IconTile icon={Sparkles} tone="sun" size="md" />
          <div className="min-w-0 flex-[1_1_14rem]">
            <p className="text-sm font-bold text-foreground">Sua primeira compra tem {DISCOUNT_PCT}% de desconto</p>
            <p className="type-body-sm mt-0.5 text-secondary">O desconto é aplicado automaticamente no carrinho.</p>
          </div>
          <Sticker tone="sun" size="md" tilt={-1} className="hidden sm:inline-flex">
            {DISCOUNT_PCT}% OFF
          </Sticker>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Fechar aviso de desconto"
            className="press absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[480px] rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState icon={ShoppingBag} tone="danger" title="Não foi possível carregar os modelos" description={error} />
      ) : products.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="Nenhum modelo disponível no momento" description="Volte em breve ou fale com a gente no WhatsApp." />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const hasDemo = Boolean(CATEGORY_META[inferCategory(product.name)].demo)
            const hasMedia = hasDemo || (product.references?.length ?? 0) > 0
            return (
              <ProductCard
                key={product.id}
                product={product}
                variant="dashboard"
                showDiscount={isFirstPurchase}
                onDemo={hasMedia ? openPortfolio : undefined}
                actions={
                  <div className={cn('mt-4 grid gap-2', hasMedia ? 'grid-cols-2' : 'grid-cols-1')}>
                    {hasMedia && (
                      <Button size="sm" variant="secondary" iconLeft={Eye} onClick={() => openPortfolio(product)}>
                        Ver exemplos
                      </Button>
                    )}
                    <Button size="sm" iconLeft={ShoppingCart} onClick={() => openConfig(product)}>
                      Adicionar
                    </Button>
                  </div>
                }
              />
            )
          })}
        </div>
      )}

      <PortfolioSheet product={portfolio} open={portfolioOpen} isFirstPurchase={isFirstPurchase} onClose={() => setPortfolioOpen(false)} onAddToCart={openConfig} />

      {configuring && (
        <ConfigurarPedidoModal
          open={configOpen}
          productName={configuring.name}
          productType={configuring.id}
          basePrice={configuring.price / 100}
          onClose={() => setConfigOpen(false)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  )
}
