import { NextRequest, NextResponse } from 'next/server'
import {
  AsaasError,
  createCheckout,
  createPixPayment,
  getOrCreateCustomer,
  getPixQrCode,
  getCallbackBaseUrl,
} from '@/lib/asaas'
import { FieldValue } from 'firebase-admin/firestore'
import { HttpError, requireUser } from '@/lib/api-auth'
import { MAX_INSTALLMENTS } from '@/lib/constants'
import { adminDb } from '@/lib/firebase-admin'
import type { CartItem } from '@/types'

interface CheckoutBody {
  items: CartItem[]
  method: 'pix' | 'card'
  // Obrigatórios para PIX (cobrança transparente exige customer com CPF)
  buyerName?: string
  buyerCpf?: string
}

export async function POST(req: NextRequest) {
  try {
    // Dono do pedido vem do token de login, nunca do corpo da requisição
    const { uid: userId, email: userEmail } = await requireUser(req)
    const body = (await req.json()) as CheckoutBody
    const { items, method, buyerName, buyerCpf } = body

    if (!items?.length || !userEmail) {
      return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
    }
    if (method === 'pix' && !buyerCpf) {
      return NextResponse.json({ error: 'CPF obrigatório para PIX' }, { status: 400 })
    }

    // 1. Persiste os pedidos no Firestore ANTES do pagamento
    // O preço já vem com desconto aplicado pelo cliente
    const ordersCol = adminDb().collection('orders')
    const orderRefs = await Promise.all(
      items.map((item) => {
        return ordersCol.add({
          userId,
          productName: item.productName,
          productType: item.productType,
          projectName: item.projectName,
          briefing: item.briefing,
          reference: item.reference,
          prazo: item.prazo,
          price: item.finalPrice,
          status: 'pending_payment',
          deliveryUrl: null,
          checkoutId: '',
          createdAt: FieldValue.serverTimestamp(),
        })
      })
    )

    const orderIds = orderRefs.map((r) => r.id).join(',')
    const total = items.reduce((sum, item) => sum + item.finalPrice, 0)

    // 2a. PIX transparente: cobrança avulsa, QR Code exibido no nosso site
    if (method === 'pix') {
      try {
        const customer = await getOrCreateCustomer(
          buyerName || userEmail.split('@')[0],
          buyerCpf!,
          userEmail
        )
        const payment = await createPixPayment({
          customerId: customer.id,
          value: total,
          description: `Crably — ${items.map((i) => i.projectName).join(', ')}`,
          externalReference: orderIds,
        })

        // checkoutId guarda o id do gateway (pay_... no PIX, uuid no checkout hospedado)
        await Promise.all(
          orderRefs.map((ref) => ref.update({ checkoutId: payment.id }))
        )

        const qr = await getPixQrCode(payment.id)
        return NextResponse.json({
          pix: {
            paymentId: payment.id,
            qrCodeImage: qr.encodedImage,
            copiaECola: qr.payload,
            expiresAt: qr.expirationDate,
          },
        })
      } catch (err) {
        // Qualquer falha no PIX transparente (conta sem permissão para cobrança avulsa,
        // CPF recusado, QR Code indisponível...) cai para o checkout hospedado,
        // onde o cliente também paga com PIX. O erro fica no log para investigação.
        console.error(
          '[checkout] PIX transparente falhou — usando checkout hospedado:',
          err instanceof Error ? err.message : err
        )
      }
    }

    // 2b. Checkout hospedado do Asaas (redirect):
    // cartão sempre; PIX apenas como fallback do fluxo transparente
    const appUrl = getCallbackBaseUrl()
    const checkout = await createCheckout({
      items: items.map((item) => ({
        name: item.productName,
        description: item.projectName,
        quantity: 1,
        value: item.finalPrice,
      })),
      billingTypes: method === 'pix' ? ['PIX', 'CREDIT_CARD'] : ['CREDIT_CARD'],
      // Parcelamento só no fluxo de cartão; o fallback do PIX fica à vista
      maxInstallments: method === 'card' ? MAX_INSTALLMENTS : 1,
      successUrl: `${appUrl}/dashboard/projetos?success=true`,
      cancelUrl: `${appUrl}/dashboard/carrinho`,
      externalReference: orderIds,
      // customerData omitido de propósito: se enviado, o Asaas exige cadastro
      // completo (telefone, endereço, CEP...) — o pagador preenche no checkout
    })

    await Promise.all(
      orderRefs.map((ref) => ref.update({ checkoutId: checkout.id }))
    )

    return NextResponse.json({ url: checkout.link })
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    const msg = error instanceof Error ? error.message : String(error)
    console.error('[checkout] ERRO:', msg)
    // O texto do Asaas (ex.: "O CPF informado é inválido.") ajuda o cliente; detalhes técnicos ficam no log
    const userMessage =
      error instanceof AsaasError && error.description
        ? error.description
        : 'Não foi possível iniciar o pagamento. Tente novamente.'
    return NextResponse.json({ error: userMessage }, { status: 500 })
  }
}
