'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Product } from '@/types'

let cached: Promise<Product[]> | null = null

function fetchProducts(): Promise<Product[]> {
  if (!cached) {
    cached = getDocs(query(collection(db, 'products'), orderBy('name')))
      .then((snap) => snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })))
      .catch((err) => {
        cached = null
        throw err
      })
  }
  return cached
}

/** Lista de produtos com cache de módulo: landing → /products reaproveita a leitura. */
export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    fetchProducts()
      .then((list) => {
        if (alive) setProducts(list)
      })
      .catch(() => {
        if (alive) setError('Não foi possível carregar os modelos agora.')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  return { products, loading, error }
}
