import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { errorResponse, HttpError, requireOwnOrder } from '@/lib/api-auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { ref } = await requireOwnOrder(req, id)
    const { domainName } = (await req.json()) as { domainName: string }
    if (typeof domainName !== 'string' || !domainName.trim()) throw new HttpError(400, 'Informe o domínio.')

    await ref.update({
      domainName: domainName.trim(),
      projectStage: 'aguardando_dominio',
      updatedAt: FieldValue.serverTimestamp(),
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return errorResponse(err, 'domain')
  }
}
