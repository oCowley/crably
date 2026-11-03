import { DISCOUNT_PCT } from './constants'

/**
 * Regra de preço de um pedido (valores em REAIS). Única fonte para o modal de
 * configuração, o checkout e o servidor (/api/checkout), que recalcula tudo e
 * nunca confia no preço enviado pelo navegador.
 */

/** Express (7 dias): +50% sobre o preço base. */
export const EXPRESS_RATE = 0.5

/** Reunião extra de alinhamento. */
export const EXTRA_MEETING_PRICE = 150

export const ADDON_PRICES = {
  seo: 297,
  copy: 497,
  analytics: 147,
  form: 197,
  brand: 497,
} as const

export type AddonId = keyof typeof ADDON_PRICES
export type Prazo = '14dias' | '7dias'

export const PRAZOS: readonly Prazo[] = ['14dias', '7dias']

// PRIMEIRACOMPRA não é cupom: o desconto de primeira compra é automático no carrinho
const COUPONS: Record<string, number> = {
  CRABLY10: 10,
  CRABLY20: 20,
}

export function parseCoupon(code: string | undefined | null): { code: string; pct: number } | null {
  if (!code) return null
  const key = code.trim().toUpperCase()
  const pct = COUPONS[key]
  return pct ? { code: key, pct } : null
}

export function isAddonId(id: unknown): id is AddonId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(ADDON_PRICES, id)
}

export interface PriceSelection {
  /** Preço do produto em reais (products.price / 100). */
  basePrice: number
  prazo: Prazo
  extraMeeting: boolean
  addons: readonly AddonId[]
  /** Percentual do cupom já validado (parseCoupon). */
  couponPct?: number
}

export interface PriceBreakdown {
  expressAdd: number
  meetingAdd: number
  addonsTotal: number
  subtotal: number
  discount: number
  finalPrice: number
}

export function priceBreakdown({ basePrice, prazo, extraMeeting, addons, couponPct }: PriceSelection): PriceBreakdown {
  const expressAdd = prazo === '7dias' ? Math.round(basePrice * EXPRESS_RATE) : 0
  const meetingAdd = extraMeeting ? EXTRA_MEETING_PRICE : 0
  const addonsTotal = [...new Set(addons)].reduce((sum, id) => sum + ADDON_PRICES[id], 0)
  const subtotal = basePrice + expressAdd + meetingAdd + addonsTotal
  // arredonda em centavos: arredondar em reais zera o desconto em preços baixos
  const discount = couponPct ? Math.round(subtotal * couponPct) / 100 : 0
  return { expressAdd, meetingAdd, addonsTotal, subtotal, discount, finalPrice: subtotal - discount }
}

// ─── descontos do checkout ──────────────────────────────────────────────────
// O item mostra sempre o preço original; descontos só entram no checkout.
// Cupom e desconto de 1ª compra NÃO acumulam: vale o maior para o cliente.

export type CartDiscount =
  | { kind: 'cupom'; code: string; pct: number }
  | { kind: 'primeira_compra'; pct: number }

export function bestDiscount(coupon: { code: string; pct: number } | null, firstPurchase: boolean): CartDiscount | null {
  const first = firstPurchase ? DISCOUNT_PCT : 0
  if (coupon && coupon.pct > first) return { kind: 'cupom', code: coupon.code, pct: coupon.pct }
  return firstPurchase ? { kind: 'primeira_compra', pct: DISCOUNT_PCT } : null
}

export function discountLabel(d: CartDiscount): string {
  return d.kind === 'cupom' ? `Cupom ${d.code}` : '1ª compra'
}

const round2 = (n: number) => Math.round(n * 100) / 100

export interface CartTotals {
  subtotal: number
  discountAmount: number
  total: number
  /** Valor cobrado por item (desconto arredondado em centavos por item). */
  charged: number[]
}

export function cartTotals(listPrices: readonly number[], discount: CartDiscount | null): CartTotals {
  const charged = listPrices.map((p) => (discount ? round2(p - Math.round(p * discount.pct) / 100) : p))
  const subtotal = round2(listPrices.reduce((s, p) => s + p, 0))
  const total = round2(charged.reduce((s, p) => s + p, 0))
  return { subtotal, total, discountAmount: round2(subtotal - total), charged }
}

/** Preço original de um item do carrinho, a partir das escolhas salvas nele. */
export function cartItemListPrice(item: { basePrice: number; prazo: Prazo; extraMeeting?: boolean; selectedAddons?: string[] }): number {
  return priceBreakdown({
    basePrice: item.basePrice,
    prazo: item.prazo,
    extraMeeting: item.extraMeeting === true,
    addons: (item.selectedAddons ?? []).filter(isAddonId),
  }).finalPrice
}

/** Itens salvos antes desta versão não têm as escolhas; precisam ser revistos para ter preço confiável. */
export function isLegacyCartItem(item: { selectedAddons?: unknown; extraMeeting?: unknown }): boolean {
  return !Array.isArray(item.selectedAddons) || typeof item.extraMeeting !== 'boolean'
}

export function installmentOptions(total: number, max: number): { n: number; value: number }[] {
  return Array.from({ length: max }, (_, i) => ({ n: i + 1, value: round2(total / (i + 1)) }))
}
