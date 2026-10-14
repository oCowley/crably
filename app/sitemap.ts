import type { MetadataRoute } from 'next'
import { listProducts } from '@/lib/products.server'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.crably.com.br'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const statics: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/privacidade`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/termos`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  /* Um soluço no Firestore nunca derruba o build: o sitemap cai para as rotas estáticas. */
  let products: MetadataRoute.Sitemap = []
  try {
    products = (await listProducts()).map((p) => ({
      url: `${SITE_URL}/products/${encodeURIComponent(p.slug)}`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.8,
    }))
  } catch {
    products = []
  }

  return [...statics, ...products]
}
