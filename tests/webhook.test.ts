import { beforeEach, describe, expect, test, vi } from 'vitest'
import { db, emailsIn, firebaseAdminMock, post, stubHttp, type HttpCall } from './helpers/server'

vi.mock('@/lib/firebase-admin', () => firebaseAdminMock())

const { POST: webhook } = await import('@/app/api/webhook/route')

const TEAM = 'equipe@exemplo.com'
let calls: HttpCall[]

let eventId = 0
const send = (event: string, rest: Record<string, unknown>, id = `evt_${++eventId}`) =>
  webhook(post('/api/webhook', { id, event, ...rest }, { 'asaas-access-token': 'segredo' }))
const payment = (event: string, id = 'pay_1', extra: Record<string, unknown> = {}) => send(event, { payment: { id, ...extra } })

const pendingOrder = {
  userId: 'ana',
  productName: 'Site Institucional',
  projectName: 'Padaria da Ana',
  price: 1270.75,
  status: 'pending_payment',
  paymentStatus: 'pending',
  projectStage: 'pending_payment',
  checkoutId: 'pay_1',
}
const paidOrder = { ...pendingOrder, status: 'aguardando', paymentStatus: 'paid', projectStage: 'em_desenvolvimento' }

beforeEach(() => {
  db.clear()
  db.seed('users/ana', { name: 'Ana', email: 'ana@exemplo.com' })
  vi.stubEnv('ASAAS_WEBHOOK_TOKEN', 'segredo')
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  vi.stubEnv('TEAM_EMAIL', TEAM)
  calls = stubHttp([[/^POST https:\/\/api\.resend\.com\/emails$/, () => ({ json: { id: 'email' } })]])
})

test('token errado não altera nada', async () => {
  db.seed('orders/o1', pendingOrder)
  const res = await webhook(post('/api/webhook', { event: 'PAYMENT_CONFIRMED', payment: { id: 'pay_1' } }, { 'asaas-access-token': 'x' }))
  expect(res.status).toBe(401)
  expect(db.read('orders/o1')).toEqual(pendingOrder)
})

describe('pagamento confirmado', () => {
  test('libera o pedido no briefing', async () => {
    db.seed('orders/o1', pendingOrder)
    expect((await payment('PAYMENT_CONFIRMED')).status).toBe(200)
    expect(db.read('orders/o1')).toMatchObject({ status: 'aguardando', paymentStatus: 'paid', projectStage: 'briefing' })
    expect(db.read('users/ana')).toMatchObject({ firstPurchaseDone: true })
  })

  test('pedido antigo, sem paymentStatus, também é liberado', async () => {
    db.seed('orders/o1', { userId: 'ana', status: 'pending_payment', checkoutId: 'pay_1' })
    await payment('PAYMENT_RECEIVED')
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid', projectStage: 'briefing' })
  })

  test('evento repetido não devolve o projeto para o briefing', async () => {
    db.seed('orders/o1', paidOrder)
    await payment('PAYMENT_RECEIVED')
    expect(db.read('orders/o1')).toEqual(paidOrder)
    expect(emailsIn(calls)).toHaveLength(0)
  })

  test('checkout hospedado é encontrado pela sessão', async () => {
    db.seed('orders/o1', { ...pendingOrder, checkoutId: 'sessao-1' })
    await payment('PAYMENT_CONFIRMED', 'pay_9', { checkoutSession: 'sessao-1' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid' })
  })

  test('pedido sem vínculo é encontrado pela externalReference', async () => {
    db.seed('orders/o1', { ...pendingOrder, checkoutId: '' })
    db.seed('orders/o2', { ...pendingOrder, checkoutId: '' })
    await payment('PAYMENT_CONFIRMED', 'pay_7', { externalReference: 'o1,o2' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid', checkoutId: 'pay_7' })
    expect(db.read('orders/o2')).toMatchObject({ paymentStatus: 'paid', checkoutId: 'pay_7' })
  })

  test('cliente que paga o primeiro PIX depois de gerar outro também é liberado', async () => {
    db.seed('orders/o1', { ...pendingOrder, checkoutId: 'pay_segundo' })
    await payment('PAYMENT_RECEIVED', 'pay_primeiro', { externalReference: 'o1' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid', checkoutId: 'pay_primeiro' })
  })

  test('evento sem id conhecido não toca pedidos sem vínculo', async () => {
    db.seed('orders/o1', { ...pendingOrder, checkoutId: '' })
    await payment('PAYMENT_CONFIRMED', 'pay_x', { checkoutSession: '' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'pending' })
  })

  test('avisa equipe e cliente uma única vez, mesmo com eventos simultâneos', async () => {
    db.seed('orders/o1', pendingOrder)
    db.seed('orders/o2', { ...pendingOrder, projectName: 'Filial' })
    await Promise.all([payment('PAYMENT_CONFIRMED'), payment('PAYMENT_RECEIVED'), payment('PAYMENT_CONFIRMED')])
    const emails = emailsIn(calls)
    expect(emails.map((e) => e.to).sort()).toEqual(['ana@exemplo.com', TEAM])
    for (const e of emails) {
      expect(e.text).toContain('Padaria da Ana')
      expect(e.text).toContain('Filial')
    }
  })
})

test('pagamento de pedido cancelado alerta a equipe e não promete projeto ao cliente', async () => {
  db.seed('orders/o1', { ...pendingOrder, cancelledAt: new Date() })
  await payment('PAYMENT_RECEIVED')
  expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid', cancelledAt: expect.any(Date) })
  expect(emailsIn(calls)).toMatchObject([{ to: TEAM, subject: expect.stringContaining('cancelado') }])
})

test('sem chave do Resend o pedido é liberado e nada sai para a rede', async () => {
  vi.stubEnv('RESEND_API_KEY', '')
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  db.seed('orders/o1', pendingOrder)
  await payment('PAYMENT_CONFIRMED')
  expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid' })
  expect(calls).toHaveLength(0)
})

describe('estorno, contestação e recusa', () => {
  test('reembolso encerra o pedido sem apagar a etapa e avisa a equipe', async () => {
    db.seed('orders/o1', paidOrder)
    await payment('PAYMENT_REFUNDED')
    await payment('PAYMENT_REFUNDED')
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'refunded', projectStage: 'em_desenvolvimento' })
    expect(emailsIn(calls).map((e) => e.to)).toEqual([TEAM])
  })

  test('pagamento confirmado atrasado não reabre pedido reembolsado', async () => {
    db.seed('orders/o1', { ...paidOrder, paymentStatus: 'refunded' })
    await payment('PAYMENT_RECEIVED')
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'refunded' })
  })

  test('contestação suspende o pedido; ganhar a disputa reativa na mesma etapa', async () => {
    db.seed('orders/o1', paidOrder)
    await payment('PAYMENT_CHARGEBACK_REQUESTED')
    await payment('PAYMENT_CHARGEBACK_DISPUTE')
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'disputed', disputedPaymentId: 'pay_1' })
    expect(emailsIn(calls)).toHaveLength(1)

    await payment('PAYMENT_AWAITING_CHARGEBACK_REVERSAL')
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'disputed' })
    await payment('PAYMENT_CONFIRMED')
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid', projectStage: 'em_desenvolvimento' })
    expect(emailsIn(calls).map((e) => e.to)).toEqual([TEAM, TEAM])
  })

  test('outra parcela recebida não encerra a contestação', async () => {
    db.seed('orders/o1', { ...paidOrder, paymentStatus: 'disputed', disputedPaymentId: 'pay_1' })
    await payment('PAYMENT_RECEIVED', 'pay_2', { externalReference: 'o1' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'disputed' })
  })

  test('cartão reprovado na análise marca recusado e avisa o cliente', async () => {
    db.seed('orders/o1', pendingOrder)
    await payment('PAYMENT_REPROVED_BY_RISK_ANALYSIS')
    expect(db.read('orders/o1')).toMatchObject({ status: 'pending_payment', paymentStatus: 'failed' })
    expect(emailsIn(calls).map((e) => e.to)).toContain('ana@exemplo.com')
  })

  test('recusa não derruba pedido já pago', async () => {
    db.seed('orders/o1', paidOrder)
    await payment('PAYMENT_CREDIT_CARD_CAPTURE_REFUSED')
    expect(db.read('orders/o1')).toEqual(paidOrder)
  })

  test('estorno de cobrança que não é a do pedido só avisa a equipe', async () => {
    db.seed('orders/o1', paidOrder)
    await payment('PAYMENT_REFUNDED', 'pay_duplicado', { externalReference: 'o1' })
    expect(db.read('orders/o1')).toEqual(paidOrder)
    expect(emailsIn(calls).map((e) => e.to)).toEqual([TEAM])
  })

  test('reembolso parcial não encerra o pedido, só avisa a equipe', async () => {
    db.seed('orders/o1', paidOrder)
    await payment('PAYMENT_PARTIALLY_REFUNDED')
    expect(db.read('orders/o1')).toEqual(paidOrder)
    expect(emailsIn(calls).map((e) => e.to)).toEqual([TEAM])
  })
})

describe('parcelado', () => {
  const installments = { ...paidOrder, installmentId: 'ins_1' }

  test('reembolso das 3 parcelas encerra o pedido com um aviso só', async () => {
    db.seed('orders/o1', installments)
    for (const id of ['pay_1', 'pay_2', 'pay_3']) await payment('PAYMENT_REFUNDED', id, { installment: 'ins_1', externalReference: 'o1' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'refunded' })
    expect(emailsIn(calls)).toHaveLength(1)
  })

  test('contestação de outra parcela suspende o pedido', async () => {
    db.seed('orders/o1', installments)
    await payment('PAYMENT_CHARGEBACK_REQUESTED', 'pay_2', { installment: 'ins_1', externalReference: 'o1' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'disputed', disputedPaymentId: 'pay_2' })
  })

  test('quando a resposta do cartão se perdeu, o parcelamento é vinculado na liberação', async () => {
    db.seed('orders/o1', { ...pendingOrder, checkoutId: '' })
    await payment('PAYMENT_CONFIRMED', 'pay_2', { installment: 'ins_1', externalReference: 'o1' })
    await payment('PAYMENT_REFUNDED', 'pay_1', { installment: 'ins_1', externalReference: 'o1' })
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'refunded', installmentId: 'ins_1' })
  })
})

test('evento reenviado pelo Asaas não repete o aviso', async () => {
  db.seed('orders/o1', paidOrder)
  await send('PAYMENT_PARTIALLY_REFUNDED', { payment: { id: 'pay_1' } }, 'evt_igual')
  await send('PAYMENT_PARTIALLY_REFUNDED', { payment: { id: 'pay_1' } }, 'evt_igual')
  expect(emailsIn(calls)).toHaveLength(1)
})

test('evento reenviado depois de ganhar a contestação não suspende de novo', async () => {
  db.seed('orders/o1', paidOrder)
  await send('PAYMENT_CHARGEBACK_REQUESTED', { payment: { id: 'pay_1' } }, 'evt_cb')
  await payment('PAYMENT_CONFIRMED')
  await send('PAYMENT_CHARGEBACK_REQUESTED', { payment: { id: 'pay_1' } }, 'evt_cb')
  expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid' })
})

test.each(['PAYMENT_REFUNDED', 'PAYMENT_CHARGEBACK_REQUESTED'])('%s em pedido que nunca foi pago não muda nada', async (event) => {
  db.seed('orders/o1', { ...pendingOrder, paymentStatus: 'failed' })
  await payment(event)
  expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'failed' })
  expect(emailsIn(calls)).toHaveLength(0)
})

describe('revisão', () => {
  const inRevision = { ...paidOrder, projectStage: 'em_revisao', revisionCheckoutId: 'pay_rev' }

  test('paga libera a revisão e avisa a equipe uma vez', async () => {
    db.seed('orders/o1', inRevision)
    await Promise.all([payment('PAYMENT_CONFIRMED', 'pay_rev'), payment('PAYMENT_RECEIVED', 'pay_rev')])
    expect(db.read('orders/o1')).toMatchObject({ revisionPaid: true, projectStage: 'em_revisao', paymentStatus: 'paid' })
    expect(emailsIn(calls).filter((e) => e.to === TEAM)).toHaveLength(1)
  })

  test('é encontrada pela externalReference quando a resposta do cartão se perdeu', async () => {
    db.seed('orders/o1', { ...inRevision, revisionCheckoutId: '' })
    await payment('PAYMENT_CONFIRMED', 'pay_rev', { externalReference: 'revision:o1' })
    expect(db.read('orders/o1')).toMatchObject({ revisionPaid: true, revisionCheckoutId: 'pay_rev' })
  })

  test('reembolso da revisão não encerra o projeto', async () => {
    db.seed('orders/o1', { ...inRevision, revisionPaid: true })
    await payment('PAYMENT_REFUNDED', 'pay_rev')
    expect(db.read('orders/o1')).toMatchObject({ revisionPaid: false, revisionPaymentStatus: 'refunded', paymentStatus: 'paid' })
  })

  test('ganhar a contestação da revisão não volta o projeto entregue para a revisão', async () => {
    db.seed('orders/o1', { ...inRevision, revisionPaid: true, revisionPaymentStatus: 'paid', projectStage: 'entregue' })
    await payment('PAYMENT_CHARGEBACK_REQUESTED', 'pay_rev')
    expect(db.read('orders/o1')).toMatchObject({ revisionPaymentStatus: 'disputed' })
    await payment('PAYMENT_CONFIRMED', 'pay_rev')
    expect(db.read('orders/o1')).toMatchObject({ revisionPaymentStatus: 'paid', revisionPaid: true, projectStage: 'entregue' })
    expect(emailsIn(calls).filter((e) => e.to === 'ana@exemplo.com')).toHaveLength(0)
  })

  test('parcela da revisão recebida não encerra a contestação de outra parcela', async () => {
    db.seed('orders/o1', { ...inRevision, revisionPaid: true, revisionPaymentStatus: 'disputed', revisionDisputedPaymentId: 'pay_rev' })
    await payment('PAYMENT_RECEIVED', 'pay_rev2', { externalReference: 'revision:o1' })
    expect(db.read('orders/o1')).toMatchObject({ revisionPaymentStatus: 'disputed', revisionCheckoutId: 'pay_rev' })
  })

  test('pagamento atrasado não reabre revisão reembolsada', async () => {
    db.seed('orders/o1', { ...inRevision, revisionPaid: false, revisionPaymentStatus: 'refunded' })
    await payment('PAYMENT_RECEIVED', 'pay_rev')
    expect(db.read('orders/o1')).toMatchObject({ revisionPaid: false })
  })
})

describe('falhas', () => {
  test('e-mail fora do ar não impede a liberação do pedido', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    stubHttp([[/resend/, () => ({ status: 500, json: { message: 'fora do ar' } })]])
    db.seed('orders/o1', pendingOrder)
    expect((await payment('PAYMENT_CONFIRMED')).status).toBe(200)
    expect(db.read('orders/o1')).toMatchObject({ paymentStatus: 'paid' })
  })

  test('erro no banco devolve 500 para o Asaas reenviar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(db, 'runTransaction').mockRejectedValue(new Error('indisponível'))
    db.seed('orders/o1', pendingOrder)
    expect((await payment('PAYMENT_CONFIRMED')).status).toBe(500)
  })
})
