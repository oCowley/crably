import 'server-only'
import { cache } from 'react'
import { getApps, initializeApp } from 'firebase/app'
import { collection, getDocs, getFirestore, limit, orderBy, query, where } from 'firebase/firestore/lite'
import { firebaseConfig } from './firebase-config'
import type { Product } from '@/types'

/**
 * Leitura server-side do catálogo (ISR / generateMetadata / sitemap).
 * Usa firestore/lite (REST, sem websockets) numa app própria para não
 * colidir com o client SDK que os componentes client inicializam no SSR.
 */
const APP_NAME = 'crably-server-lite'

function liteDb() {
  const app = getApps().find((a) => a.name === APP_NAME) ?? initializeApp(firebaseConfig, APP_NAME)
  return getFirestore(app)
}

function toProduct(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    name: String(data.name ?? ''),
    slug: String(data.slug ?? ''),
    price: Number(data.price ?? 0),
    description: String(data.description ?? ''),
    images: Array.isArray(data.images) ? (data.images as string[]) : [],
    references: Array.isArray(data.references) ? (data.references as Product['references']) : [],
  }
}

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const snap = await getDocs(query(collection(liteDb(), 'products'), where('slug', '==', slug), limit(1)))
  if (snap.empty) return null
  const d = snap.docs[0]
  return toProduct(d.id, d.data())
})

export const listProducts = cache(async (): Promise<Product[]> => {
  const snap = await getDocs(query(collection(liteDb(), 'products'), orderBy('name')))
  return snap.docs.map((d) => toProduct(d.id, d.data()))
})
