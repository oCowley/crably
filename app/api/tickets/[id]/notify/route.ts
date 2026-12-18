import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { errorResponse, HttpError, requireUser } from '@/lib/api-auth'
import { adminDb } from '@/lib/firebase-admin'
import { notifyTicketOpened } from '@/lib/notifications.server'
import { limitTicketNotices } from '@/lib/rate-limit.server'

/** Avisa a equipe de um chamado que o cliente acabou de abrir (o chamado é gravado pelo navegador). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const user = await requireUser(req)
    const ref = adminDb().collection('tickets').doc(id)

    const snap = await ref.get()
    if (!snap.exists) throw new HttpError(404, 'Chamado não encontrado.')
    if (snap.data()!.userId !== user.uid) throw new HttpError(403, 'Você não tem acesso a este chamado.')
    await limitTicketNotices(user.uid)

    // Transação: clique duplo ou reenvio não gera dois avisos
    const first = await adminDb().runTransaction(async (tx) => {
      if ((await tx.get(ref)).data()?.notifiedAt) return false
      tx.update(ref, { notifiedAt: FieldValue.serverTimestamp() })
      return true
    })
    if (first) await notifyTicketOpened({ id, data: snap.data()! })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return errorResponse(err, 'tickets/notify')
  }
}
