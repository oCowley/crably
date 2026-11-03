/**
 * Validação do cartão e dos dados do titular, usada na tela de checkout e no
 * servidor. Nada aqui guarda ou registra os dados: só confere o formato.
 */

export const digits = (v: unknown) => (typeof v === 'string' ? v.replace(/\D/g, '') : '')

/** Dígito verificador (Luhn) do número do cartão. */
export function luhnValid(number: string): boolean {
  const d = digits(number)
  if (d.length < 13 || d.length > 19) return false
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return sum % 10 === 0
}

/** "MM/AA" ou "MM/AAAA" → { month: "MM", year: "AAAA" }, ou null se inválida/vencida. */
export function parseExpiry(value: string, now = new Date()): { month: string; year: string } | null {
  const m = /^\s*(\d{1,2})\s*\/\s*(\d{2}|\d{4})\s*$/.exec(value ?? '')
  if (!m) return null
  const month = Number(m[1])
  const year = m[2].length === 2 ? 2000 + Number(m[2]) : Number(m[2])
  if (month < 1 || month > 12) return null
  const lastDayOfMonth = new Date(year, month, 0, 23, 59, 59)
  if (lastDayOfMonth < now || year > now.getFullYear() + 20) return null
  return { month: String(month).padStart(2, '0'), year: String(year) }
}

export interface CardFields {
  number: string
  holderName: string
  expiry: string
  ccv: string
}

export interface HolderFields {
  postalCode: string
  addressNumber: string
  phone: string
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>

export function validateCard(card: CardFields): FieldErrors<CardFields> {
  const errors: FieldErrors<CardFields> = {}
  if (!luhnValid(card.number)) errors.number = 'Número do cartão inválido.'
  if ((card.holderName ?? '').trim().length < 3) errors.holderName = 'Informe o nome como está no cartão.'
  if (!parseExpiry(card.expiry)) errors.expiry = 'Validade inválida ou vencida.'
  if (!/^\d{3,4}$/.test(digits(card.ccv))) errors.ccv = 'CVV inválido.'
  return errors
}

export function validateHolder(h: HolderFields): FieldErrors<HolderFields> {
  const errors: FieldErrors<HolderFields> = {}
  if (digits(h.postalCode).length !== 8) errors.postalCode = 'CEP inválido.'
  if (!(h.addressNumber ?? '').trim()) errors.addressNumber = 'Informe o número.'
  const phone = digits(h.phone)
  if (phone.length < 10 || phone.length > 11) errors.phone = 'Celular inválido.'
  return errors
}

export function maskCardNumber(raw: string): string {
  return digits(raw).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function maskExpiry(raw: string): string {
  const d = digits(raw).slice(0, 4)
  return d.length <= 2 ? d : `${d.slice(0, 2)}/${d.slice(2)}`
}

export function maskCep(raw: string): string {
  const d = digits(raw).slice(0, 8)
  return d.length <= 5 ? d : `${d.slice(0, 5)}-${d.slice(5)}`
}

/** Bandeira pelo prefixo (só para exibição). */
export function cardBrand(number: string): string | null {
  const d = digits(number)
  // Elo e Hipercard antes: alguns prefixos Elo começam com 4 ou 5
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(d)) return 'Elo'
  if (/^(606282|3841)/.test(d)) return 'Hipercard'
  if (/^4/.test(d)) return 'Visa'
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return 'Mastercard'
  if (/^3[47]/.test(d)) return 'Amex'
  return null
}
