import 'server-only'
import { FieldValue } from 'firebase-admin/firestore'
import { adminDb } from './firebase-admin'

export interface FulfillmentResult {
  orders: number
  revisions: number
}

/**
 * Marca como pagos os pedidos vinculados a um id do Asaas
 * (uuid do checkout hospedado ou pay_... da cobrança PIX transparente).
 * Idempotente: pode ser chamada pelo webhook e pela confirmação manual.
 * Roda com o Admin SDK: só deve ser chamada depois de confirmar o pagamento no Asaas.
 *
 * - checkoutId          → compra principal (pending_payment → aguardando)
 * - revisionCheckoutId  → revisão paga (projectStage → em_revisao)
 */
export async function markOrdersPaid(gatewayId: string, externalReference?: string | null): Promise<FulfillmentResult> {
  const db = adminDb()
  const orders = db.collection('orders')

  let ordersSnap = await orders.where('checkoutId', '==', gatewayId).get()

  // Cartão: se a resposta do Asaas se perdeu (timeout) o pedido ficou sem checkoutId.
  // A externalReference da cobrança traz os ids dos pedidos; vincula os que ainda estão pendentes.
  if (ordersSnap.empty && externalReference && !externalReference.startsWith('revision:')) {
    const ids = externalReference.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 20)
    const snaps = ids.length ? await db.getAll(...ids.map((id) => orders.doc(id))) : []
    const orphans = snaps.filter((d) => d.exists && d.data()!.status === 'pending_payment' && !d.data()!.checkoutId)
    if (orphans.length) {
      await Promise.all(orphans.map((d) => d.ref.update({ checkoutId: gatewayId })))
      ordersSnap = await orders.where('checkoutId', '==', gatewayId).get()
    }
  }

  if (!ordersSnap.empty) {
    // O Asaas entrega eventos "ao menos uma vez": só avança pedidos ainda pendentes,
    // para um evento repetido não devolver um projeto em andamento para o briefing
    const pending = ordersSnap.docs.filter((d) => d.data().status === 'pending_payment')
    await Promise.all(
      pending.map((d) =>
        d.ref.update({
          status: 'aguardando',
          projectStage: 'briefing',
          updatedAt: FieldValue.serverTimestamp(),
        })
      )
    )

    // Marca primeira compra como concluída
    const userId = ordersSnap.docs[0].data().userId as string | undefined
    if (userId) {
      await db
        .collection('users')
        .doc(userId)
        .set({ firstPurchaseDone: true, updatedAt: FieldValue.serverTimestamp() }, { merge: true })
    }
    return { orders: ordersSnap.size, revisions: 0 }
  }

  let revisionSnap = await orders.where('revisionCheckoutId', '==', gatewayId).get()

  // Revisão paga com cartão cuja resposta se perdeu: externalReference = "revision:<pedido>"
  if (revisionSnap.empty && externalReference?.startsWith('revision:')) {
    const orderRef = orders.doc(externalReference.slice('revision:'.length).trim())
    const order = await orderRef.get()
    if (order.exists && order.data()!.revisionPaid !== true) {
      await orderRef.update({ revisionCheckoutId: gatewayId })
      revisionSnap = await orders.where('revisionCheckoutId', '==', gatewayId).get()
    }
  }
  const unpaidRevisions = revisionSnap.docs.filter((d) => d.data().revisionPaid !== true)
  await Promise.all(
    unpaidRevisions.map((d) =>
      d.ref.update({
        projectStage: 'em_revisao',
        revisionPaid: true,
        updatedAt: FieldValue.serverTimestamp(),
      })
    )
  )
  return { orders: 0, revisions: revisionSnap.size }
}
