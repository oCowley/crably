import { NextRequest, NextResponse } from 'next/server'
import { markOrdersPaid } from '@/lib/fulfillment'

interface AsaasWebhookPayload {
  id: string
  event: string
  checkout?: { id: string }
  payment?: { id: string; externalReference?: string | null }
}

/**
 * Webhook do Asaas. Configure em Integrações > Webhooks apontando para
 * /api/webhook, com o mesmo token de ASAAS_WEBHOOK_TOKEN. Eventos usados:
 * - CHECKOUT_PAID                        → checkout hospedado (cartão / PIX fallback / revisão)
 * - PAYMENT_RECEIVED / PAYMENT_CONFIRMED → cobrança avulsa (PIX transparente)
 */
export async function POST(req: NextRequest) {
  // O Asaas envia de volta o token de autenticação definido ao configurar o webhook
  const token = req.headers.get('asaas-access-token')
  if (!process.env.ASAAS_WEBHOOK_TOKEN || token !== process.env.ASAAS_WEBHOOK_TOKEN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const payload = (await req.json()) as AsaasWebhookPayload

  try {
    // Checkout hospedado (cartão)
    if (payload.event === 'CHECKOUT_PAID' && payload.checkout?.id) {
      await markOrdersPaid(payload.checkout.id)
    }

    // Cobrança avulsa (PIX transparente): RECEIVED = dinheiro caiu,
    // CONFIRMED = pagamento confirmado (cartão)
    if (
      (payload.event === 'PAYMENT_RECEIVED' || payload.event === 'PAYMENT_CONFIRMED') &&
      payload.payment?.id
    ) {
      await markOrdersPaid(payload.payment.id, payload.payment.externalReference)
    }
  } catch (err) {
    console.error('[webhook] Erro no Firestore', err)
    // 500 faz o Asaas reenviar o evento (a fila pausa após falhas seguidas)
    return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
