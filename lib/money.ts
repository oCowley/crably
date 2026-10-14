/**
 * Dinheiro em REAIS (pedidos, itens do carrinho, add-ons). Para o catálogo,
 * que guarda CENTAVOS, use `lib/pricing.ts`.
 *
 * Regra de unidade: `products.price` = centavos; `orders.price` e
 * `CartItem.basePrice/finalPrice` = reais.
 */
const full = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2 })
const whole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export function formatBRL(reais: number, opts: { decimals?: boolean } = {}): string {
  return (opts.decimals === false ? whole : full).format(reais)
}

/** Centavos → reais (para somar com `orders.price`). */
export function centsToReais(cents: number): number {
  return cents / 100
}
