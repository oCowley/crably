import 'server-only'
import { HttpError } from './api-auth'
import { adminDb } from './firebase-admin'
import {
  bestDiscount,
  cartTotals,
  isAddonId,
  parseCoupon,
  priceBreakdown,
  PRAZOS,
  type AddonId,
  type CartDiscount,
  type Prazo,
} from './order-pricing'
import { usedFirstPurchase } from './order-status'
import type { CartItem } from '@/types'

/** Máximo de itens por checkout (proteção contra abuso). */
const MAX_ITEMS = 10

export interface PricedItem {
  productId: string
  productName: string
  projectName: string
  briefing: string
  reference: string
  prazo: Prazo
  basePrice: number
  extraMeeting: boolean
  addons: AddonId[]
  /** Preço original do item (sem desconto). */
  listPrice: number
  /** Valor cobrado do item, com o desconto do carrinho. */
  price: number
}

export interface PricedCart {
  items: PricedItem[]
  discount: CartDiscount | null
  subtotal: number
  discountAmount: number
  total: number
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/**
 * Recalcula o carrinho a partir dos produtos no Firestore e das escolhas do cliente.
 * Desconto do carrinho: cupom OU 1ª compra, o maior (não acumulam). O total enviado
 * pelo navegador só serve para conferir: se diverge, nada é cobrado (409).
 */
export async function priceCart(userId: string, items: CartItem[], couponCode: unknown, expectedTotal: unknown): Promise<PricedCart> {
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'Carrinho vazio.')
  if (items.length > MAX_ITEMS) throw new HttpError(400, `No máximo ${MAX_ITEMS} sites por compra.`)

  const coupon = typeof couponCode === 'string' && couponCode.trim() ? parseCoupon(couponCode) : null
  if (typeof couponCode === 'string' && couponCode.trim() && !coupon) {
    throw new HttpError(400, `O cupom ${str(couponCode, 30)} é inválido ou expirou. Remova-o para continuar.`)
  }

  const db = adminDb()

  // Primeira compra: nenhum pedido além de checkouts abandonados (mesma regra do checkout no navegador)
  const ordersSnap = await db.collection('orders').where('userId', '==', userId).get()
  const firstPurchase = !ordersSnap.docs.some((d) => usedFirstPurchase(d.data()))

  const productIds = [...new Set(items.map((i) => (typeof i.productType === 'string' ? i.productType : '')).filter(Boolean))]
  const productSnaps = productIds.length ? await db.getAll(...productIds.map((id) => db.collection('products').doc(id))) : []
  const products = new Map(productSnaps.filter((s) => s.exists).map((s) => [s.id, s.data()!]))

  const base = items.map((item) => {
    const product = products.get(item.productType)
    const cents = Number(product?.price)
    if (!product || !Number.isFinite(cents) || cents <= 0) {
      throw new HttpError(400, `O modelo "${str(item.productName, 80)}" não está mais disponível. Remova-o do carrinho.`)
    }
    if (!PRAZOS.includes(item.prazo)) throw new HttpError(400, 'Prazo inválido no carrinho.')

    const rawAddons: unknown[] = Array.isArray(item.selectedAddons) ? item.selectedAddons : []
    if (!rawAddons.every(isAddonId)) throw new HttpError(400, 'Adicional inválido no carrinho.')
    const addons = [...new Set(rawAddons as AddonId[])]

    const basePrice = cents / 100
    const extraMeeting = item.extraMeeting === true
    const { finalPrice: listPrice } = priceBreakdown({ basePrice, prazo: item.prazo, extraMeeting, addons })

    return {
      productId: item.productType,
      productName: String(product.name ?? item.productName),
      projectName: str(item.projectName, 120),
      briefing: str(item.briefing, 5000),
      reference: str(item.reference, 500),
      prazo: item.prazo,
      basePrice,
      extraMeeting,
      addons,
      listPrice,
    }
  })

  const discount = bestDiscount(coupon, firstPurchase)
  const totals = cartTotals(
    base.map((b) => b.listPrice),
    discount
  )

  if (typeof expectedTotal !== 'number' || Math.abs(expectedTotal - totals.total) > 0.01) {
    throw new HttpError(409, 'O valor do carrinho mudou. Recarregue a página e confira o total antes de pagar.')
  }

  return {
    items: base.map((b, i) => ({ ...b, price: totals.charged[i] })),
    discount,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    total: totals.total,
  }
}
