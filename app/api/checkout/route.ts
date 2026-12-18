import { NextRequest, NextResponse } from 'next/server'
import { FieldValue, type DocumentReference } from 'firebase-admin/firestore'
import {
  AsaasError,
  createCheckout,
  createPixPayment,
  getOrCreateCustomer,
  getPixQrCode,
  getCallbackBaseUrl,
} from '@/lib/asaas'
import { HttpError, requireUser } from '@/lib/api-auth'
import { digits, type CardFields, type HolderFields } from '@/lib/card'
import { priceCart, type PricedCart } from '@/lib/checkout-pricing.server'
import { MAX_INSTALLMENTS } from '@/lib/constants'
import { adminDb } from '@/lib/firebase-admin'
import { markOrdersPaid } from '@/lib/fulfillment'
import { chargeCard, clientIp, parseCardRequest, type CardRequest } from '@/lib/payments.server'
import { limitCardAttempts, limitPixAttempts } from '@/lib/rate-limit.server'
import type { CartItem } from '@/types'

// Cobrança de cartão é síncrona; o Asaas recomenda até 60s de timeout
export const maxDuration = 60

interface CheckoutBody {
  items: CartItem[]
  method: 'pix' | 'card'
  couponCode?: string | null
  /** Total que o cliente viu no checkout; o servidor recalcula e confere. */
  expectedTotal: number
  buyerName?: string
  buyerCpf?: string
  // Só no cartão (dados digitados na tela da Crably; nunca gravados nem registrados)
  card?: CardFields
  holder?: HolderFields
  installments?: number
}

async function createOrders(userId: string, cart: PricedCart): Promise<DocumentReference[]> {
  const ordersCol = adminDb().collection('orders')
  return Promise.all(
    cart.items.map((item) =>
      ordersCol.add({
        userId,
        productName: item.productName,
        productId: item.productId,
        productType: item.productId,
        projectName: item.projectName,
        briefing: item.briefing,
        reference: item.reference,
        prazo: item.prazo,
        price: item.price,
        // Composição do preço, para a equipe saber o que foi contratado
        listPrice: item.listPrice,
        basePrice: item.basePrice,
        addons: item.addons,
        extraMeeting: item.extraMeeting,
        discountKind: cart.discount?.kind ?? null,
        discountPct: cart.discount?.pct ?? 0,
        couponCode: cart.discount?.kind === 'cupom' ? cart.discount.code : null,
        firstPurchaseDiscount: cart.discount?.kind === 'primeira_compra',
        status: 'pending_payment',
        paymentStatus: 'pending',
        projectStage: 'pending_payment',
        deliveryUrl: null,
        checkoutId: '',
        createdAt: FieldValue.serverTimestamp(),
      })
    )
  )
}

/** Checkout hospedado do Asaas (redirect): plano B quando a cobrança direta não está disponível. */
async function hostedCheckout(cart: PricedCart, orderRefs: DocumentReference[], method: 'pix' | 'card') {
  const appUrl = getCallbackBaseUrl()
  const checkout = await createCheckout({
    items: cart.items.map((item) => ({ name: item.productName, description: item.projectName, quantity: 1, value: item.price })),
    billingTypes: method === 'pix' ? ['PIX', 'CREDIT_CARD'] : ['CREDIT_CARD'],
    // Parcelamento só no fluxo de cartão; o fallback do PIX fica à vista
    maxInstallments: method === 'card' ? MAX_INSTALLMENTS : 1,
    successUrl: `${appUrl}/dashboard/projetos?success=true`,
    cancelUrl: `${appUrl}/dashboard/carrinho`,
    externalReference: orderRefs.map((r) => r.id).join(','),
    // customerData omitido de propósito: se enviado, o Asaas exige cadastro completo
  })
  await Promise.all(orderRefs.map((ref) => ref.update({ checkoutId: checkout.id })))
  return NextResponse.json({ url: checkout.link })
}

export async function POST(req: NextRequest) {
  try {
    // Dono do pedido vem do token de login, nunca do corpo da requisição
    const { uid: userId, email: userEmail } = await requireUser(req)
    const body = (await req.json()) as CheckoutBody
    const { method, buyerName } = body
    const buyerCpf = digits(body.buyerCpf)

    if (!userEmail) throw new HttpError(400, 'Sua conta não tem e-mail. Atualize o cadastro.')
    if (method !== 'pix' && method !== 'card') throw new HttpError(400, 'Forma de pagamento inválida.')
    if (buyerCpf.length !== 11 && buyerCpf.length !== 14) throw new HttpError(400, 'CPF ou CNPJ inválido.')

    // Cartão: valida tudo ANTES de criar pedido ou falar com o Asaas
    const cardRequest: CardRequest | null = method === 'card' ? parseCardRequest(body) : null

    // 1. Preço recalculado no servidor; o total do navegador só é conferido
    const cart = await priceCart(userId, body.items, body.couponCode, body.expectedTotal)

    if (method === 'card') await limitCardAttempts(userId, clientIp(req))
    else await limitPixAttempts(userId)

    // 2. Pedidos criados ANTES do pagamento (o webhook os encontra pelo checkoutId)
    const orderRefs = await createOrders(userId, cart)
    const externalReference = orderRefs.map((r) => r.id).join(',')
    const description = `Crably — ${cart.items.map((i) => i.projectName).join(', ')}`
    const customerName = (buyerName || userEmail.split('@')[0]).slice(0, 100)

    // 3a. PIX transparente: QR Code exibido no nosso site
    if (method === 'pix') {
      try {
        const customer = await getOrCreateCustomer(customerName, buyerCpf, userEmail)
        const payment = await createPixPayment({ customerId: customer.id, value: cart.total, description, externalReference })
        await Promise.all(orderRefs.map((ref) => ref.update({ checkoutId: payment.id })))
        const qr = await getPixQrCode(payment.id)
        return NextResponse.json({
          pix: { paymentId: payment.id, qrCodeImage: qr.encodedImage, copiaECola: qr.payload, expiresAt: qr.expirationDate },
        })
      } catch (err) {
        console.error('[checkout] PIX transparente falhou — usando checkout hospedado:', err instanceof Error ? err.message : err)
        return await hostedCheckout(cart, orderRefs, 'pix')
      }
    }

    // 3b. Cartão na tela da Crably, cobrado direto pela API do Asaas
    const charge = await chargeCard({
      buyerName: buyerName ?? '',
      cpfCnpj: buyerCpf,
      email: userEmail,
      value: cart.total,
      description,
      externalReference,
      request: cardRequest!,
      remoteIp: clientIp(req),
    })

    if (charge.outcome === 'declined') {
      // Recusado: o Asaas não cria a cobrança. Remove os pedidos provisórios.
      await Promise.all(orderRefs.map((ref) => ref.delete()))
      return NextResponse.json({ error: charge.message }, { status: 402 })
    }
    if (charge.outcome === 'unavailable') return await hostedCheckout(cart, orderRefs, 'card')

    await Promise.all(
      orderRefs.map((ref) =>
        ref.update({ checkoutId: charge.paymentId, installmentId: charge.installmentId, paymentMethod: 'card', installments: cardRequest!.installments })
      )
    )
    if (charge.outcome === 'paid') {
      // Cartão já cobrado: se a liberação falhar aqui, o webhook do Asaas libera pelo checkoutId
      await markOrdersPaid(charge.paymentId).catch((e) => console.error('[checkout] liberação adiada para o webhook:', e instanceof Error ? e.message : e))
      return NextResponse.json({ status: 'paid' })
    }
    // Em análise antifraude: o webhook confirma ou reprova depois
    return NextResponse.json({ status: 'pending' })
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[checkout] ERRO:', error instanceof Error ? error.message : String(error))
    // O texto do Asaas (ex.: "O CPF informado é inválido.") ajuda o cliente; detalhes técnicos ficam no log
    const userMessage =
      error instanceof AsaasError && error.description ? error.description : 'Não foi possível iniciar o pagamento. Tente novamente.'
    return NextResponse.json({ error: userMessage }, { status: 500 })
  }
}
