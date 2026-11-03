import { DISCOUNT_PCT } from './constants'

/**
 * Regra de preço de um pedido (valores em REAIS). Única fonte para o modal de
 * configuração, o carrinho e o servidor (/api/checkout), que recalcula tudo e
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

/** Preço de um item com o desconto de primeira compra, por item e em centavos (como o checkout cobra). */
export function withFirstPurchaseDiscount(price: number): number {
  return Math.round(price * (1 - DISCOUNT_PCT / 100) * 100) / 100
}
