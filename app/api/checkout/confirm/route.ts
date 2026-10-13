import { NextRequest, NextResponse } from 'next/server'
import { isCheckoutPaid, isPaymentPaid } from '@/lib/asaas'
import { markOrdersPaid } from '@/lib/fulfillment'

interface ConfirmBody {
  sessionId: string
}

/**
 * Confirmação manual (botão "verificar pagamento" e polling do modal PIX).
 * Complementa o webhook — útil em localhost, onde o webhook do Asaas não chega.
 */
export async function POST(req: NextRequest) {
  try {
    const { sessionId } = (await req.json()) as ConfirmBody

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId obrigatório' }, { status: 400 })
    }

    // pay_... = cobrança PIX transparente; uuid = sessão do checkout hospedado
    const paid = sessionId.startsWith('pay_')
      ? await isPaymentPaid(sessionId)
      : await isCheckoutPaid(sessionId)
    if (!paid) {
      return NextResponse.json({ status: 'unpaid' })
    }

    const result = await markOrdersPaid(sessionId)
    if (result.orders === 0 && result.revisions === 0) {
      return NextResponse.json({ status: 'no_orders' })
    }

    return NextResponse.json({ status: 'confirmed', orderCount: result.orders })
  } catch (error) {
    console.error('[checkout/confirm]', error)
    return NextResponse.json({ error: 'Erro ao confirmar pagamento' }, { status: 500 })
  }
}
