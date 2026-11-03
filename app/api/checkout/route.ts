import { NextRequest, NextResponse } from 'next/server'
import { FieldValue, type DocumentReference } from 'firebase-admin/firestore'
import {
  AsaasError,
  CARD_PAID_STATUSES,
  createCardPayment,
  createCheckout,
  createPixPayment,
  getOrCreateCustomer,
  getPixQrCode,
  getCallbackBaseUrl,
} from '@/lib/asaas'
import { HttpError, requireUser } from '@/lib/api-auth'
import { digits, parseExpiry, validateCard, validateHolder, type CardFields, type HolderFields } from '@/lib/card'
import { priceCart, type PricedCart } from '@/lib/checkout-pricing.server'
import { MAX_INSTALLMENTS } from '@/lib/constants'
import { adminDb } from '@/lib/firebase-admin'
import { markOrdersPaid } from '@/lib/fulfillment'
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

/** IP do pagador (o Asaas exige o do dispositivo, não o do servidor). */
function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip') || '0.0.0.0'
}

async function createOrders(userId: string, cart: PricedCart): Promise<DocumentReference[]> {
  const ordersCol = adminDb().collection('orders')
  return Promise.all(
    cart.items.map((item) =>
      ordersCol.add({
        userId,
        productName: item.productName,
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
    let cardData: { card: CardFields; holder: HolderFields; installments: number; expiry: { month: string; year: string } } | null = null
    if (method === 'card') {
      const card = body.card
      const holder = body.holder
      if (!card || !holder) throw new HttpError(400, 'Preencha os dados do cartão.')
      const problems = { ...validateCard(card), ...validateHolder(holder) }
      const first = Object.values(problems)[0]
      if (first) throw new HttpError(400, first)
      const installments = Number(body.installments ?? 1)
      if (!Number.isInteger(installments) || installments < 1 || installments > MAX_INSTALLMENTS) {
        throw new HttpError(400, `Parcelamento em até ${MAX_INSTALLMENTS}x.`)
      }
      cardData = { card, holder, installments, expiry: parseExpiry(card.expiry)! }
    }

    // 1. Preço recalculado no servidor; o total do navegador só é conferido
    const cart = await priceCart(userId, body.items, body.couponCode, body.expectedTotal)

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
    const { card, holder, installments, expiry } = cardData!
    try {
      const customer = await getOrCreateCustomer(customerName, buyerCpf, userEmail)
      const payment = await createCardPayment({
        customerId: customer.id,
        value: cart.total,
        installments,
        description,
        externalReference,
        card: {
          holderName: card.holderName.trim().slice(0, 100),
          number: digits(card.number),
          expiryMonth: expiry.month,
          expiryYear: expiry.year,
          ccv: digits(card.ccv),
        },
        holder: {
          name: (buyerName || card.holderName).trim().slice(0, 100),
          email: userEmail,
          cpfCnpj: buyerCpf,
          postalCode: digits(holder.postalCode),
          addressNumber: holder.addressNumber.trim().slice(0, 10),
          phone: digits(holder.phone),
          mobilePhone: digits(holder.phone),
        },
        remoteIp: clientIp(req),
      })

      await Promise.all(orderRefs.map((ref) => ref.update({ checkoutId: payment.id, paymentMethod: 'card', installments })))

      if (CARD_PAID_STATUSES.includes(payment.status)) {
        await markOrdersPaid(payment.id)
        return NextResponse.json({ status: 'paid' })
      }
      // Em análise antifraude: o webhook confirma ou reprova depois
      return NextResponse.json({ status: 'pending' })
    } catch (err) {
      if (err instanceof AsaasError && err.status === 400) {
        // Recusado: o Asaas não cria a cobrança. Remove os pedidos provisórios.
        await Promise.all(orderRefs.map((ref) => ref.delete()))
        return NextResponse.json(
          { error: err.description || 'Pagamento não autorizado. Confira os dados do cartão ou tente outro cartão.' },
          { status: 402 }
        )
      }
      if (err instanceof AsaasError) {
        // Cobrança direta indisponível (permissão da conta, instabilidade): segue pelo checkout hospedado
        console.error('[checkout] cartão direto indisponível — usando checkout hospedado:', err.message)
        return await hostedCheckout(cart, orderRefs, 'card')
      }
      // Timeout/rede: o cartão pode ter sido cobrado. Os pedidos ficam pendentes e o webhook conclui.
      console.error('[checkout] cartão sem resposta do Asaas:', err instanceof Error ? err.name : 'erro')
      throw new HttpError(504, 'Não recebemos a confirmação do pagamento. Antes de tentar de novo, confira em Meus projetos se ele foi aprovado.')
    }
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
