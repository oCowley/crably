import { DISCOUNT_PCT, MAX_INSTALLMENTS } from './constants'

/**
 * Helpers de preço do catálogo. `products.price` está em CENTAVOS.
 * (Pedidos e itens do carrinho guardam REAIS; para esses use `lib/money.ts`.)
 */

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Formata centavos como R$ 1.234,56. */
export function formatBRL(cents: number): string {
  return brl.format(cents / 100)
}

/** Preço com o desconto da primeira compra aplicado, em centavos. */
export function discounted(cents: number, pct: number = DISCOUNT_PCT): number {
  return Math.round((cents * (100 - pct)) / 100)
}

/** Valor da parcela (sem juros), em centavos. */
export function installment(cents: number, n: number = MAX_INSTALLMENTS): number {
  return Math.round(cents / n)
}
