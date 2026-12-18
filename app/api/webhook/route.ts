import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { applyPaymentEvent, reportPartialRefund, type PaymentEvent } from '@/lib/fulfillment'

interface AsaasWebhookPayload {
  id: string
  event: string
  checkout?: { id: string }
  payment?: { id: string; externalReference?: string | null; checkoutSession?: string | null; installment?: string | null }
}

/**
 * Eventos do Asaas que mudam pedidos. Todos precisam estar marcados no webhook do painel.
 * PAYMENT_AWAITING_CHARGEBACK_REVERSAL fica de fora: a disputa só termina quando o dinheiro
 * volta, e aí chega um CONFIRMED ou RECEIVED.
 */
const EVENTS: Record<string, PaymentEvent> = {
  CHECKOUT_PAID: 'paid',
  PAYMENT_CONFIRMED: 'paid',
  PAYMENT_RECEIVED: 'paid',
  PAYMENT_REFUNDED: 'refunded',
  PAYMENT_CHARGEBACK_REQUESTED: 'disputed',
  PAYMENT_CHARGEBACK_DISPUTE: 'disputed',
  PAYMENT_REPROVED_BY_RISK_ANALYSIS: 'failed',
  PAYMENT_CREDIT_CARD_CAPTURE_REFUSED: 'failed',
}

/**
 * Webhook do Asaas. Configure em Integrações > Webhooks apontando para
 * /api/webhook, com o mesmo token de ASAAS_WEBHOOK_TOKEN e os eventos acima
 * mais PAYMENT_PARTIALLY_REFUNDED.
 */
export async function POST(req: NextRequest) {
  // O Asaas envia de volta o token de autenticação definido ao configurar o webhook
  const token = req.headers.get('asaas-access-token')
  if (!process.env.ASAAS_WEBHOOK_TOKEN || token !== process.env.ASAAS_WEBHOOK_TOKEN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id: eventId, event, payment, checkout } = (await req.json()) as AsaasWebhookPayload
  const link = { ids: [payment?.id, payment?.checkoutSession, checkout?.id], installment: payment?.installment, externalReference: payment?.externalReference }

  try {
    // O Asaas reenvia o mesmo evento (mesmo id) quando não recebe 200 a tempo: processa uma vez
    const seen = eventId ? adminDb().collection('webhookEvents').doc(String(eventId).replace(/\//g, '_').slice(0, 500)) : null
    if (seen && (await seen.get()).exists) return NextResponse.json({ received: true })

    if (event in EVENTS) await applyPaymentEvent(EVENTS[event], link)
    else if (event === 'PAYMENT_PARTIALLY_REFUNDED') await reportPartialRefund(link)

    // Falhar aqui só faz o evento ser reprocessado, o que não muda pedido nenhum
    await seen?.set({ event, receivedAt: new Date(), expiresAt: new Date(Date.now() + 30 * 86_400_000) }).catch((e) => console.error('[webhook] evento não registrado:', e))
  } catch (err) {
    console.error('[webhook] Erro no Firestore', event, err)
    // 500 faz o Asaas reenviar o evento (a fila pausa após falhas seguidas)
    return NextResponse.json({ error: 'DB error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
