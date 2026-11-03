'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { cartItemListPrice, isLegacyCartItem } from '@/lib/order-pricing'
import type { CartItem } from '@/types'

const STORAGE_KEY = 'crably_cart'
const COUPON_KEY = 'crably_cart_coupon'

interface CartContextValue {
  items: CartItem[]
  /** Cupom do checkout (vale para o carrinho inteiro). */
  couponCode: string | null
  addItem: (item: Omit<CartItem, 'id'>) => void
  removeItem: (id: string) => void
  updateItem: (id: string, updates: Partial<Omit<CartItem, 'id'>>) => void
  setCouponCode: (code: string | null) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue>({
  items: [],
  couponCode: null,
  addItem: () => {},
  removeItem: () => {},
  updateItem: () => {},
  setCouponCode: () => {},
  clearCart: () => {},
})

function read(key: string): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // storage cheio ou indisponível
  }
}

/**
 * Carrega o carrinho. Itens da versão anterior traziam o cupom dentro do item e o
 * preço já com desconto: o cupom sobe para o carrinho e o preço volta ao original.
 */
function loadCart(): { items: CartItem[]; coupon: string | null } {
  let coupon = read(COUPON_KEY)
  let items: CartItem[] = []
  try {
    const raw = read(STORAGE_KEY)
    items = raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    items = []
  }
  items = items.map((item) => {
    if (!item.couponCode) return item
    coupon = coupon ?? item.couponCode
    const rest = { ...item }
    delete rest.couponCode
    return isLegacyCartItem(rest) ? rest : { ...rest, finalPrice: cartItemListPrice(rest) }
  })
  return { items, coupon }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState(loadCart)
  const [items, setItems] = useState<CartItem[]>(initial.items)
  const [couponCode, setCouponCode] = useState<string | null>(initial.coupon)

  useEffect(() => {
    write(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    write(COUPON_KEY, couponCode)
  }, [couponCode])

  function addItem(item: Omit<CartItem, 'id'>) {
    const id = crypto.randomUUID()
    setItems((prev) => [...prev, { ...item, id }])
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  function updateItem(id: string, updates: Partial<Omit<CartItem, 'id'>>) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)))
  }

  function clearCart() {
    setItems([])
    setCouponCode(null)
  }

  return (
    <CartContext.Provider value={{ items, couponCode, addItem, removeItem, updateItem, setCouponCode, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
