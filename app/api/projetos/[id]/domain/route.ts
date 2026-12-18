import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { errorResponse, HttpError, requirePaidOrder } from '@/lib/api-auth'
import { notifyDomainSent } from '@/lib/notifications.server'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { ref, data } = await requirePaidOrder(req, id, 'aguardando_dominio')
    const { domainName } = (await req.json()) as { domainName: string }
    if (typeof domainName !== 'string' || !domainName.trim()) throw new HttpError(400, 'Informe o domínio.')

    await ref.update({
      domainName: domainName.trim(),
      projectStage: 'aguardando_dominio',
      updatedAt: FieldValue.serverTimestamp(),
    })
    await notifyDomainSent({ id, data }, domainName.trim())

    return NextResponse.json({ ok: true })
  } catch (err) {
    return errorResponse(err, 'domain')
  }
}
