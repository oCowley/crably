import 'server-only'
import { createHmac } from 'node:crypto'
import { HttpError } from './api-auth'
import { adminDb } from './firebase-admin'
import { notifyCardDeclineWave } from './notifications.server'

/**
 * Limite de tentativas: no pagamento, contra quem usa o checkout para testar cartões
 * roubados; nos chamados, contra enxurrada de e-mails. Contadores de janela fixa na coleção `rateLimits` (só o servidor acessa),
 * em transação: em serverless, contar em memória não vale entre instâncias.
 */
interface Limit {
  name: string
  max: number
  windowMs: number
}

const MINUTE = 60_000
const CARD_BY_USER: Limit = { name: 'cartao-conta', max: 5, windowMs: 15 * MINUTE }
const CARD_BY_IP: Limit = { name: 'cartao-ip', max: 15, windowMs: 60 * MINUTE }
const PIX_BY_USER: Limit = { name: 'pix-conta', max: 10, windowMs: 60 * MINUTE }
const TICKET_BY_USER: Limit = { name: 'chamado-conta', max: 10, windowMs: 60 * MINUTE }
/** Recusas no site inteiro. Quem troca de conta e de IP esbarra aqui. */
const CARD_DECLINES: Limit = { name: 'cartao-recusas', max: 30, windowMs: 60 * MINUTE }

// Com chave secreta: um hash simples de IPv4 seria revertido por tentativa
const hash = (value: string) => createHmac('sha256', process.env.ASAAS_API_KEY ?? '').update(value).digest('hex').slice(0, 32)
const refOf = ({ name }: Limit, key: string) => adminDb().collection('rateLimits').doc(`${name}:${hash(key)}`)
const isOpen = (data: { startedAt?: number } | undefined, { windowMs }: Limit) => Boolean(data?.startedAt && Date.now() - data.startedAt < windowMs)

/** Registra uma ocorrência e devolve o total da janela (para de contar em max + 1). */
async function hit(limit: Limit, key: string): Promise<number> {
  const ref = refOf(limit, key)
  return adminDb().runTransaction(async (tx) => {
    const data = (await tx.get(ref)).data() as { count: number; startedAt: number } | undefined
    const current = isOpen(data, limit) ? data! : { count: 0, startedAt: Date.now() }
    if (current.count > limit.max) return current.count
    const count = current.count + 1
    // expiresAt permite ligar uma política de TTL do Firestore para limpar contadores velhos
    tx.set(ref, { count, startedAt: current.startedAt, expiresAt: new Date(current.startedAt + limit.windowMs) })
    return count
  })
}

/** Chamar logo antes de cobrar, depois das validações que não custam nada ao Asaas. */
export async function limitCardAttempts(userId: string, ip: string): Promise<void> {
  if ((await hit(CARD_BY_USER, userId)) > CARD_BY_USER.max) {
    throw new HttpError(429, 'Muitas tentativas com cartão. Aguarde 15 minutos ou pague por PIX.')
  }
  // Em IPv6 uma pessoa controla o bloco inteiro: conta pelo prefixo
  const network = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip
  if ((await hit(CARD_BY_IP, network)) > CARD_BY_IP.max) {
    throw new HttpError(429, 'Muitas tentativas com cartão nesta rede. Aguarde uma hora ou pague por PIX.')
  }
}

export async function limitPixAttempts(userId: string): Promise<void> {
  if ((await hit(PIX_BY_USER, userId)) > PIX_BY_USER.max) {
    throw new HttpError(429, 'Muitos códigos PIX gerados. Aguarde uma hora e tente de novo, ou fale com a gente no WhatsApp.')
  }
}

export async function limitTicketNotices(userId: string): Promise<void> {
  if ((await hit(TICKET_BY_USER, userId)) > TICKET_BY_USER.max) throw new HttpError(429, 'Muitos chamados abertos. Aguarde uma hora.')
}

export async function recordCardDecline(): Promise<void> {
  if ((await hit(CARD_DECLINES, 'site')) === CARD_DECLINES.max) await notifyCardDeclineWave(CARD_DECLINES.max)
}

/** Onda de recusas em andamento: o cartão vai para o checkout do Asaas, que tem proteção própria. */
export async function directCardPaused(): Promise<boolean> {
  const data = (await refOf(CARD_DECLINES, 'site').get()).data()
  return isOpen(data, CARD_DECLINES) && data!.count >= CARD_DECLINES.max
}
