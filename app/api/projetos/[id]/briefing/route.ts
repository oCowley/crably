import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { errorResponse, HttpError, requirePaidOrder } from '@/lib/api-auth'
import { notifyBriefingSent } from '@/lib/notifications.server'

interface BriefingBody {
  notes: string
  references: string[]
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { ref, data } = await requirePaidOrder(req, id, 'briefing')
    const { notes, references }: BriefingBody = await req.json()
    if (typeof notes !== 'string' || !Array.isArray(references)) throw new HttpError(400, 'Dados inválidos.')

    const refs = references.filter((r): r is string => typeof r === 'string' && r.trim().length > 0).slice(0, 5)

    await ref.update({
      briefingNotes: notes,
      references: refs,
      projectStage: 'agendamento',
      updatedAt: FieldValue.serverTimestamp(),
    })
    await notifyBriefingSent({ id, data }, notes, refs)

    return NextResponse.json({ ok: true })
  } catch (err) {
    return errorResponse(err, 'briefing')
  }
}
