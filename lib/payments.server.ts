import 'server-only'
import type { NextRequest } from 'next/server'
import { AsaasError, CARD_PAID_STATUSES, createCardPayment, getOrCreateCustomer } from './asaas'
import { HttpError } from './api-auth'
import { digits, parseExpiry, validateCard, validateHolder, type CardFields, type HolderFields } from './card'
import { MAX_INSTALLMENTS } from './constants'
import { directCardPaused, recordCardDecline } from './rate-limit.server'

/**
 * Cobrança de cartão na tela da Crably (checkout e revisão). Os dados do cartão
 * só passam por aqui a caminho do Asaas: nunca são gravados nem registrados.
 */

export interface CardRequest {
  card: CardFields
  holder: HolderFields
  installments: number
  expiry: { month: string; year: string }
}

/** Valida cartão, titular e parcelas do corpo da requisição. Lança HttpError 400 com a primeira falha. */
export function parseCardRequest(body: { card?: CardFields; holder?: HolderFields; installments?: unknown }): CardRequest {
  const { card, holder } = body
  if (!card || !holder) throw new HttpError(400, 'Preencha os dados do cartão.')
  const first = Object.values({ ...validateCard(card), ...validateHolder(holder) })[0]
  if (first) throw new HttpError(400, first)
  const installments = Number(body.installments ?? 1)
  if (!Number.isInteger(installments) || installments < 1 || installments > MAX_INSTALLMENTS) {
    throw new HttpError(400, `Parcelamento em até ${MAX_INSTALLMENTS}x.`)
  }
  return { card, holder, installments, expiry: parseExpiry(card.expiry)! }
}

/** IP do pagador (o Asaas exige o do dispositivo, não o do servidor). */
export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip') || '0.0.0.0'
}

export type CardChargeResult =
  | { outcome: 'paid' | 'pending'; paymentId: string; installmentId: string | null }
  /** Recusado pelo Asaas/operadora: nada foi cobrado. */
  | { outcome: 'declined'; message: string }
  /** Cobrança direta indisponível (permissão da conta, instabilidade, onda de recusas): usar o checkout hospedado. */
  | { outcome: 'unavailable' }

/**
 * Cobra o cartão. Timeout/erro de rede NÃO vira resultado: lança HttpError 504,
 * porque o cartão pode ter sido cobrado (o webhook conclui pela externalReference).
 */
export async function chargeCard(options: {
  /** Nome do cadastro (pode vir vazio). */
  buyerName: string
  cpfCnpj: string
  email: string
  value: number
  description: string
  externalReference: string
  request: CardRequest
  remoteIp: string
}): Promise<CardChargeResult> {
  if (await directCardPaused()) return { outcome: 'unavailable' }
  const { card, holder, installments, expiry } = options.request
  const customerName = (options.buyerName || options.email.split('@')[0]).slice(0, 100)
  let customerId: string
  try {
    customerId = (await getOrCreateCustomer(customerName, options.cpfCnpj, options.email)).id
  } catch (err) {
    // Cadastro recusado (CPF inválido, por exemplo): nenhum cartão foi tentado
    if (err instanceof AsaasError && err.status === 400) return { outcome: 'declined', message: err.description || 'Confira o CPF ou CNPJ.' }
    if (err instanceof AsaasError) return { outcome: 'unavailable' }
    throw err
  }
  try {
    const payment = await createCardPayment({
      customerId,
      value: options.value,
      installments,
      description: options.description,
      externalReference: options.externalReference,
      card: {
        holderName: card.holderName.trim().slice(0, 100),
        number: digits(card.number),
        expiryMonth: expiry.month,
        expiryYear: expiry.year,
        ccv: digits(card.ccv),
      },
      holder: {
        name: (options.buyerName || card.holderName).trim().slice(0, 100),
        email: options.email,
        cpfCnpj: options.cpfCnpj,
        postalCode: digits(holder.postalCode),
        addressNumber: holder.addressNumber.trim().slice(0, 10),
        phone: digits(holder.phone),
        mobilePhone: digits(holder.phone),
      },
      remoteIp: options.remoteIp,
    })
    return { outcome: CARD_PAID_STATUSES.includes(payment.status) ? 'paid' : 'pending', paymentId: payment.id, installmentId: payment.installment ?? null }
  } catch (err) {
    if (err instanceof AsaasError && err.status === 400) {
      await recordCardDecline().catch((e) => console.error('[pagamento] recusa não contada:', e instanceof Error ? e.message : e))
      return { outcome: 'declined', message: err.description || 'Pagamento não autorizado. Confira os dados do cartão ou tente outro cartão.' }
    }
    if (err instanceof AsaasError) {
      console.error('[pagamento] cartão direto indisponível — usando checkout hospedado:', err.message)
      return { outcome: 'unavailable' }
    }
    console.error('[pagamento] cartão sem resposta do Asaas:', err instanceof Error ? err.name : 'erro')
    throw new HttpError(504, 'Não recebemos a confirmação do pagamento. Antes de tentar de novo, confira em Meus projetos se ele foi aprovado.')
  }
}
