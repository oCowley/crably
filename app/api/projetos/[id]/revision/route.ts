import { NextRequest, NextResponse } from 'next/server'
import { FieldValue } from 'firebase-admin/firestore'
import { errorResponse, requireOwnOrder } from '@/lib/api-auth'
import { createCheckout, getCallbackBaseUrl } from '@/lib/asaas'
import { MAX_INSTALLMENTS } from '@/lib/constants'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { ref } = await requireOwnOrder(req, id)

    const appUrl = getCallbackBaseUrl()
    const checkout = await createCheckout({
      items: [{ name: 'Revisão do projeto', quantity: 1, value: 297 }],
      maxInstallments: MAX_INSTALLMENTS,
      successUrl: `${appUrl}/dashboard/projetos/${id}?revisao=paga`,
      cancelUrl: `${appUrl}/dashboard/projetos/${id}`,
      externalReference: `revision:${id}`,
    })

    // O webhook identifica o pagamento de revisão por este campo
    await ref.update({
      revisionCheckoutId: checkout.id,
      updatedAt: FieldValue.serverTimestamp(),
    })

    return NextResponse.json({ url: checkout.link })
  } catch (err) {
    return errorResponse(err, 'revision')
  }
}
