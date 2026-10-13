import { db } from '@/lib/firebase'
import {
  doc,
  setDoc,
  updateDoc,
  getDocs,
  query,
  collection,
  where,
  serverTimestamp,
} from 'firebase/firestore'

export interface FulfillmentResult {
  orders: number
  revisions: number
}

/**
 * Marca como pagos os pedidos vinculados a um id do Asaas
 * (uuid do checkout hospedado ou pay_... da cobrança PIX transparente).
 * Idempotente: pode ser chamada pelo webhook e pela confirmação manual.
 *
 * - checkoutId          → compra principal (pending_payment → aguardando)
 * - revisionCheckoutId  → revisão paga (projectStage → em_revisao)
 */
export async function markOrdersPaid(gatewayId: string): Promise<FulfillmentResult> {
  const ordersSnap = await getDocs(
    query(collection(db, 'orders'), where('checkoutId', '==', gatewayId))
  )

  if (!ordersSnap.empty) {
    // O Asaas entrega eventos "ao menos uma vez": só avança pedidos ainda pendentes,
    // para um evento repetido não devolver um projeto em andamento para o briefing
    const pending = ordersSnap.docs.filter((d) => d.data().status === 'pending_payment')
    await Promise.all(
      pending.map((d) =>
        updateDoc(d.ref, {
          status: 'aguardando',
          projectStage: 'briefing',
          updatedAt: serverTimestamp(),
        })
      )
    )

    // Marca primeira compra como concluída
    const userId = ordersSnap.docs[0].data().userId as string | undefined
    if (userId) {
      await setDoc(
        doc(db, 'users', userId),
        { firstPurchaseDone: true, updatedAt: serverTimestamp() },
        { merge: true }
      )
    }
    return { orders: ordersSnap.size, revisions: 0 }
  }

  const revisionSnap = await getDocs(
    query(collection(db, 'orders'), where('revisionCheckoutId', '==', gatewayId))
  )
  const unpaidRevisions = revisionSnap.docs.filter((d) => d.data().revisionPaid !== true)
  await Promise.all(
    unpaidRevisions.map((d) =>
      updateDoc(d.ref, {
        projectStage: 'em_revisao',
        revisionPaid: true,
        updatedAt: serverTimestamp(),
      })
    )
  )
  return { orders: 0, revisions: revisionSnap.size }
}
