import { NextRequest, NextResponse } from 'next/server'
import { FieldValue, type DocumentReference } from 'firebase-admin/firestore'
import { errorResponse, HttpError, requirePaidOrder } from '@/lib/api-auth'
import { createCheckout, createPixPayment, getCallbackBaseUrl, getOrCreateCustomer, getPixQrCode } from '@/lib/asaas'
import { digits, type CardFields, type HolderFields } from '@/lib/card'
import { MAX_INSTALLMENTS, REVISION_PRICE } from '@/lib/constants'
import { markOrdersPaid } from '@/lib/fulfillment'
import { chargeCard, clientIp, parseCardRequest } from '@/lib/payments.server'
import { limitCardAttempts, limitPixAttempts } from '@/lib/rate-limit.server'

// Cobrança de cartão é síncrona; o Asaas recomenda até 60s de timeout
export const maxDuration = 60

interface RevisionBody {
  method?: 'pix' | 'card'
  buyerName?: string
  buyerCpf?: string
  card?: CardFields
  holder?: HolderFields
  installments?: number
}

/** Plano B: checkout hospedado do Asaas. */
async function hostedRevision(ref: DocumentReference, id: string) {
  const appUrl = getCallbackBaseUrl()
  const checkout = await createCheckout({
    items: [{ name: 'Revisão do projeto', quantity: 1, value: REVISION_PRICE }],
    maxInstallments: MAX_INSTALLMENTS,
    successUrl: `${appUrl}/dashboard/projetos/${id}?revisao=paga`,
    cancelUrl: `${appUrl}/dashboard/projetos/${id}`,
    externalReference: `revision:${id}`,
  })
  // O webhook identifica o pagamento de revisão por este campo
  await ref.update({ revisionCheckoutId: checkout.id, updatedAt: FieldValue.serverTimestamp() })
  return NextResponse.json({ url: checkout.link })
}

/** Revisão paga na tela da Crably (PIX ou cartão), com o checkout do Asaas como plano B. */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const { ref, data, user } = await requirePaidOrder(req, id, 'em_revisao')
    if (!user.email) throw new HttpError(400, 'Sua conta não tem e-mail. Atualize o cadastro.')
    if (data.revisionPaid === true) throw new HttpError(409, 'A revisão deste projeto já foi paga.')

    const body = ((await req.json().catch(() => ({}))) ?? {}) as RevisionBody
    const method = body.method
    if (method !== 'pix' && method !== 'card') throw new HttpError(400, 'Forma de pagamento inválida.')
    const cpf = digits(body.buyerCpf)
    if (cpf.length !== 11 && cpf.length !== 14) throw new HttpError(400, 'CPF ou CNPJ inválido.')
    const cardRequest = method === 'card' ? parseCardRequest(body) : null

    if (method === 'card') await limitCardAttempts(user.uid, clientIp(req))
    else await limitPixAttempts(user.uid)

    // Antes de cobrar: se a resposta do cartão se perder, o webhook precisa encontrar a revisão em aberto
    await ref.update({ revisionPaymentStatus: 'pending', revisionInstallmentId: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() })

    const buyerName = (body.buyerName ?? '').slice(0, 100)
    const externalReference = `revision:${id}`
    const description = `Crably — Revisão do projeto ${String(data.projectName || data.productName || '')}`.trim().slice(0, 200)

    if (method === 'pix') {
      try {
        const customer = await getOrCreateCustomer(buyerName || user.email.split('@')[0], cpf, user.email)
        const payment = await createPixPayment({ customerId: customer.id, value: REVISION_PRICE, description, externalReference })
        await ref.update({ revisionCheckoutId: payment.id, updatedAt: FieldValue.serverTimestamp() })
        const qr = await getPixQrCode(payment.id)
        return NextResponse.json({
          pix: { paymentId: payment.id, qrCodeImage: qr.encodedImage, copiaECola: qr.payload, expiresAt: qr.expirationDate },
        })
      } catch (err) {
        console.error('[revision] PIX transparente falhou — usando checkout hospedado:', err instanceof Error ? err.message : err)
        return await hostedRevision(ref, id)
      }
    }

    const charge = await chargeCard({
      buyerName,
      cpfCnpj: cpf,
      email: user.email,
      value: REVISION_PRICE,
      description,
      externalReference,
      request: cardRequest!,
      remoteIp: clientIp(req),
    })
    if (charge.outcome === 'declined') return NextResponse.json({ error: charge.message }, { status: 402 })
    if (charge.outcome === 'unavailable') return await hostedRevision(ref, id)

    await ref.update({ revisionCheckoutId: charge.paymentId, revisionInstallmentId: charge.installmentId, updatedAt: FieldValue.serverTimestamp() })
    if (charge.outcome === 'paid') {
      // Cartão já cobrado: se a liberação falhar aqui, o webhook libera pelo revisionCheckoutId
      await markOrdersPaid(charge.paymentId).catch((e) => console.error('[revision] liberação adiada para o webhook:', e instanceof Error ? e.message : e))
      return NextResponse.json({ status: 'paid' })
    }
    return NextResponse.json({ status: 'pending' })
  } catch (err) {
    return errorResponse(err, 'revision')
  }
}
