import type { Metadata } from 'next'
import { CatalogGrid } from '@/components/catalog/CatalogGrid'
import { Sticker } from '@/components/ui/Sticker'
import { DISCOUNT_PCT } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Modelos de site',
  description: `Todos os modelos de site da Crably: preço fixo, ${DISCOUNT_PCT}% de desconto na primeira compra e entrega em até 14 dias úteis.`,
  alternates: { canonical: '/products' },
}

export default function ProductsPage() {
  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 sm:pb-32 sm:pt-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Sticker tone="brand" size="sm" tilt={-1}>{DISCOUNT_PCT}% OFF na 1ª compra</Sticker>
            <Sticker tone="surface" size="sm">Entrega em até 14 dias úteis</Sticker>
          </div>
          <h1 className="type-display text-foreground">Todos os modelos</h1>
          <p className="type-body mt-4 text-secondary lg:text-lg">
            Preço fixo, demo interativo de cada tipo de site e entrega em até 14 dias úteis após o envio das informações.
          </p>
        </div>

        <CatalogGrid mode="catalog" />
      </div>
    </div>
  )
}
