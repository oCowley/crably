import 'server-only'
import { HttpError } from './api-auth'
import { adminDb } from './firebase-admin'
import { isAddonId, parseCoupon, priceBreakdown, PRAZOS, withFirstPurchaseDiscount, type AddonId, type Prazo } from './order-pricing'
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
  couponCode: string | null
  /** Valor cobrado, em reais, já com o desconto de primeira compra quando elegível. */
  price: number
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/**
 * Recalcula o preço de cada item do carrinho a partir do produto no Firestore e
 * das escolhas do cliente. O `finalPrice` enviado pelo navegador só serve para
 * conferir: se diverge (carrinho antigo, preço alterado, adulteração), nada é cobrado.
 */
export async function priceCartItems(userId: string, items: CartItem[]): Promise<{ items: PricedItem[]; firstPurchase: boolean }> {
  if (!Array.isArray(items) || items.length === 0) throw new HttpError(400, 'Carrinho vazio.')
  if (items.length > MAX_ITEMS) throw new HttpError(400, `No máximo ${MAX_ITEMS} sites por compra.`)

  const db = adminDb()

  // Primeira compra: nenhum pedido além de checkouts abandonados (mesma regra do carrinho)
  const ordersSnap = await db.collection('orders').where('userId', '==', userId).get()
  const firstPurchase = !ordersSnap.docs.some((d) => d.data().status !== 'pending_payment')

  const productIds = [...new Set(items.map((i) => (typeof i.productType === 'string' ? i.productType : '')).filter(Boolean))]
  const productSnaps = productIds.length ? await db.getAll(...productIds.map((id) => db.collection('products').doc(id))) : []
  const products = new Map(productSnaps.filter((s) => s.exists).map((s) => [s.id, s.data()!]))

  const priced = items.map((item): PricedItem => {
    const product = products.get(item.productType)
    const price = Number(product?.price)
    if (!product || !Number.isFinite(price) || price <= 0) {
      throw new HttpError(400, `O modelo "${str(item.productName, 80)}" não está mais disponível. Remova-o do carrinho.`)
    }
    if (!PRAZOS.includes(item.prazo)) throw new HttpError(400, 'Prazo inválido no carrinho.')

    const rawAddons: unknown[] = Array.isArray(item.selectedAddons) ? item.selectedAddons : []
    if (!rawAddons.every(isAddonId)) throw new HttpError(400, 'Adicional inválido no carrinho.')
    const addons = [...new Set(rawAddons as AddonId[])]

    const coupon = parseCoupon(item.couponCode)
    if (item.couponCode && !coupon) {
      throw new HttpError(400, `O cupom ${str(item.couponCode, 30)} não é mais válido. Edite o item e remova o cupom.`)
    }

    const basePrice = price / 100
    const extraMeeting = item.extraMeeting === true
    const { finalPrice } = priceBreakdown({ basePrice, prazo: item.prazo, extraMeeting, addons, couponPct: coupon?.pct })
    const charged = firstPurchase ? withFirstPurchaseDiscount(finalPrice) : finalPrice

    if (typeof item.finalPrice !== 'number' || Math.abs(item.finalPrice - charged) > 0.01) {
      throw new HttpError(409, 'O valor do carrinho está desatualizado. Remova o item e adicione de novo para ver o preço atual.')
    }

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
      couponCode: coupon?.code ?? null,
      price: charged,
    }
  })

  return { items: priced, firstPurchase }
}
