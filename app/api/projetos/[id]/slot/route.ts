import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { errorResponse, HttpError, requirePaidOrder } from '@/lib/api-auth'
import { adminDb } from '@/lib/firebase-admin'
import { notifySlotBooked } from '@/lib/notifications.server'

interface SlotBody {
  slotId: string
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { ref: orderRef, data: order } = await requirePaidOrder(req, id, 'agendamento')
    const { slotId }: SlotBody = await req.json()
    if (!slotId || typeof slotId !== 'string') throw new HttpError(400, 'Horário não informado.')

    const db = adminDb()
    const slotRef = db.collection('meetSlots').doc(slotId)

    // Transação: dois clientes não podem reservar o mesmo horário
    const booked = await db.runTransaction(async (tx) => {
      const slot = await tx.get(slotRef)
      if (!slot.exists) throw new HttpError(404, 'Horário não encontrado.')
      const data = slot.data()!
      const takenByOther = data.available === false && data.orderId && data.orderId !== id
      if (takenByOther) throw new HttpError(409, 'Esse horário acabou de ser reservado. Escolha outro.')

      tx.update(slotRef, { available: false, orderId: id, updatedAt: FieldValue.serverTimestamp() })
      tx.update(orderRef, { meetSlotId: slotId, projectStage: 'agendamento', updatedAt: FieldValue.serverTimestamp() })
      return { date: String(data.date), hour: String(data.hour) }
    })
    await notifySlotBooked({ id, data: order }, booked)

    return NextResponse.json({ ok: true })
  } catch (err) {
    return errorResponse(err, 'slot')
  }
}
