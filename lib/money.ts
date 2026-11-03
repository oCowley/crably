/**
 * Dinheiro em REAIS (pedidos, itens do carrinho, add-ons). Para o catálogo,
 * que guarda CENTAVOS, use `lib/pricing.ts`.
 *
 * Regra de unidade: `products.price` = centavos; `orders.price` e
 * `CartItem.basePrice/finalPrice` = reais.
 */
const cents = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const whole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

/** Valor inteiro sem centavos ("R$ 1.497"); com centavos, sempre dois dígitos ("R$ 3.242,50"). */
export function formatBRL(reais: number, opts: { decimals?: boolean } = {}): string {
  if (opts.decimals === false) return whole.format(reais)
  return Number.isInteger(Math.round(reais * 100) / 100) ? whole.format(reais) : cents.format(reais)
}

/** Centavos → reais (para somar com `orders.price`). */
export function centsToReais(cents: number): number {
  return cents / 100
}
