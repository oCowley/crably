import 'server-only'
import { FieldValue, type DocumentData, type DocumentSnapshot, type Transaction } from 'firebase-admin/firestore'
import { adminDb } from './firebase-admin'
import { notifyOrdersPaid, notifyPaymentProblem, notifyRevisionPaid, type NotifiedOrder } from './notifications.server'
import { paymentOf } from './order-status'

/**
 * Aplica nos pedidos o que aconteceu com o pagamento no Asaas. Roda com o Admin SDK:
 * só chamar depois de confirmar o fato com o Asaas (webhook autenticado ou consulta à API).
 *
 * O Asaas entrega cada evento "ao menos uma vez" e o webhook concorre com o checkout e
 * com o "verificar pagamento". A transação garante que só um deles faz a mudança, e só
 * ele envia os avisos.
 */
export type PaymentEvent = 'paid' | 'refunded' | 'disputed' | 'failed'

export interface PaymentLink {
  /** Ids do Asaas que identificam a cobrança: pay_... e, se houver, o uuid do checkout hospedado. */
  ids: (string | null | undefined)[]
  /** Id do parcelamento no Asaas: cada parcela tem um pay_... próprio, todas com este id. */
  installment?: string | null
  /** "id1,id2" (pedidos) ou "revision:<pedido>", gravada por nós ao criar a cobrança. */
  externalReference?: string | null
}

/** Pedidos e revisões encontrados para a cobrança, mudando ou não. */
export interface FulfillmentResult {
  orders: number
  revisions: number
}

const REVISION_PREFIX = 'revision:'
const LINK_FIELD = { order: 'checkoutId', revision: 'revisionCheckoutId' } as const
const INSTALLMENT_FIELD = { order: 'installmentId', revision: 'revisionInstallmentId' } as const

interface Found {
  kind: keyof typeof LINK_FIELD
  docs: DocumentSnapshot[]
  /** false = achado só pela externalReference: o pedido não guarda o id desta cobrança. */
  linked: boolean
}

async function findOrders(tx: Transaction, ids: string[], installment: string, externalReference: string): Promise<Found> {
  const orders = adminDb().collection('orders')
  for (const kind of ['order', 'revision'] as const) {
    const byId = ids.length ? (await tx.get(orders.where(LINK_FIELD[kind], 'in', ids))).docs : []
    const byInstallment = installment ? (await tx.get(orders.where(INSTALLMENT_FIELD[kind], '==', installment))).docs : []
    const docs = [...new Map([...byId, ...byInstallment].map((d) => [d.id, d])).values()]
    if (docs.length) return { kind, docs, linked: true }
  }
  const revision = externalReference.startsWith(REVISION_PREFIX)
  const orderIds = (revision ? externalReference.slice(REVISION_PREFIX.length) : externalReference)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && !s.includes('/'))
    .slice(0, 20)
  const docs = orderIds.length ? await tx.getAll(...orderIds.map((id) => orders.doc(id))) : []
  return { kind: revision ? 'revision' : 'order', docs: docs.filter((d) => d.exists), linked: false }
}

/** O que muda no pedido; null = nada (evento repetido, atrasado ou sem efeito). */
function orderPatch(event: PaymentEvent, data: DocumentData, paymentId: string): DocumentData | null {
  const payment = paymentOf(data)
  switch (event) {
    case 'paid':
      if (payment === 'pending' || payment === 'failed') {
        return { status: 'aguardando', paymentStatus: 'paid', projectStage: 'briefing', paidAt: FieldValue.serverTimestamp() }
      }
      // Contestação ganha. Cada parcela tem id próprio: só a cobrança contestada encerra a disputa.
      if (payment === 'disputed' && data.disputedPaymentId === paymentId) {
        return { paymentStatus: 'paid', disputedPaymentId: FieldValue.delete() }
      }
      return null
    // Estorno ou contestação só fazem sentido em pedido que foi pago
    case 'refunded':
      return payment === 'paid' || payment === 'disputed' ? { paymentStatus: 'refunded' } : null
    case 'disputed':
      return payment === 'paid' ? { paymentStatus: 'disputed', disputedPaymentId: paymentId } : null
    case 'failed':
      return payment === 'pending' ? { paymentStatus: 'failed' } : null
  }
}

/** Revisão opcional, cobrada à parte: nunca mexe no pagamento do projeto. */
function revisionPatch(event: PaymentEvent, data: DocumentData, paymentId: string): DocumentData | null {
  const current = data.revisionPaymentStatus
  const paid = data.revisionPaid === true
  switch (event) {
    case 'paid':
      // Contestação ganha: só a cobrança contestada encerra a disputa, e o projeto fica na etapa em que está
      if (current === 'disputed') {
        return data.revisionDisputedPaymentId === paymentId ? { revisionPaymentStatus: 'paid', revisionDisputedPaymentId: FieldValue.delete() } : null
      }
      if (paid || current === 'refunded') return null
      return { projectStage: 'em_revisao', revisionPaid: true, revisionPaymentStatus: 'paid' }
    case 'refunded':
      return paid ? { revisionPaid: false, revisionPaymentStatus: 'refunded' } : null
    case 'disputed':
      return paid && current !== 'disputed' ? { revisionPaymentStatus: 'disputed', revisionDisputedPaymentId: paymentId } : null
    case 'failed':
      return data.revisionPaid === true || current === 'failed' ? null : { revisionPaymentStatus: 'failed' }
  }
}

export async function applyPaymentEvent(event: PaymentEvent, link: PaymentLink): Promise<FulfillmentResult> {
  const db = adminDb()
  const ids = [...new Set(link.ids.filter((id): id is string => Boolean(id)))]
  const paymentId = ids[0] ?? ''
  const installment = link.installment ?? ''

  const { found, changed, unlinked } = await db.runTransaction(async (tx) => {
    const found = await findOrders(tx, ids, installment, link.externalReference ?? '')
    const field = LINK_FIELD[found.kind]
    // Pedido achado pela externalReference passa a guardar esta cobrança
    const relink = found.linked ? {} : { [field]: paymentId, ...(installment ? { [INSTALLMENT_FIELD[found.kind]]: installment } : {}) }
    const changed: NotifiedOrder[] = []
    const unlinked: NotifiedOrder[] = []

    for (const doc of found.docs) {
      const data = doc.data()!
      const patch = found.kind === 'order' ? orderPatch(event, data, paymentId) : revisionPatch(event, data, paymentId)
      if (!patch) continue
      // Estorno, contestação ou recusa de OUTRA cobrança (PIX duplicado, por exemplo) não
      // pode encerrar um pedido que está pago: a equipe confere.
      if (event !== 'paid' && !found.linked && data[field]) {
        if (event !== 'failed') unlinked.push({ id: doc.id, data })
        continue
      }
      tx.update(doc.ref, { ...patch, ...relink, updatedAt: FieldValue.serverTimestamp() })
      changed.push({ id: doc.id, data })
    }

    if (event === 'paid' && found.kind === 'order' && changed.length) {
      tx.set(db.collection('users').doc(String(changed[0].data.userId)), { firstPurchaseDone: true, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
    }
    return { found, changed, unlinked }
  })

  await notifyPaymentProblem('unlinked', unlinked)
  if (found.kind === 'revision') {
    const disputeWon = changed.filter((o) => o.data.revisionPaymentStatus === 'disputed')
    if (disputeWon.length) await notifyPaymentProblem('dispute_won', disputeWon, 'revisão')
    else await (event === 'paid' ? notifyRevisionPaid(changed) : notifyPaymentProblem(event, changed, 'revisão'))
    return { orders: 0, revisions: found.docs.length }
  }
  if (event !== 'paid') await notifyPaymentProblem(event, changed)
  else if (changed.some((o) => paymentOf(o.data) === 'disputed')) await notifyPaymentProblem('dispute_won', changed)
  else await notifyOrdersPaid(changed)
  return { orders: found.docs.length, revisions: 0 }
}

/** Reembolso parcial: o projeto continua, só a equipe fica sabendo. */
export async function reportPartialRefund(link: PaymentLink): Promise<void> {
  const ids = link.ids.filter((id): id is string => Boolean(id))
  const { docs } = await adminDb().runTransaction((tx) => findOrders(tx, ids, link.installment ?? '', link.externalReference ?? ''))
  await notifyPaymentProblem('partial_refund', docs.map((d) => ({ id: d.id, data: d.data()! })))
}

/** Libera os pedidos (ou a revisão) de uma cobrança que o Asaas confirmou como paga. */
export function markOrdersPaid(gatewayId: string, externalReference?: string | null): Promise<FulfillmentResult> {
  return applyPaymentEvent('paid', { ids: [gatewayId], externalReference })
}
