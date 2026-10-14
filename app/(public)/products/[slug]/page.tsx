import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug } from '@/lib/products.server'
import { CATEGORY_META, inferCategory } from '@/lib/catalog'
import { ProductDetail } from './ProductDetail'

interface Props {
  params: Promise<{ slug: string }>
}

/* ISR: o catálogo muda raramente; 10 min cobre edições do admin sem rebuild. */
export const revalidate = 600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug).catch(() => null)
  if (!product) return { title: 'Modelo de site' }
  const description = product.description.slice(0, 155)
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.name} | Crably`,
      description,
      images: product.images[0] ? [{ url: product.images[0], width: 1280, height: 800, alt: product.name }] : undefined,
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug).catch(() => null)
  if (!product) notFound()

  const category = inferCategory(product.name)
  const demo = CATEGORY_META[category].demo

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images,
    brand: { '@type': 'Brand', name: 'Crably' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'BRL',
      price: (product.price / 100).toFixed(2),
      availability: 'https://schema.org/InStock',
      url: `https://www.crably.com.br/products/${product.slug}`,
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductDetail product={product} demo={demo} categoryLabel={CATEGORY_META[category].label} features={CATEGORY_META[category].features} />
    </>
  )
}
