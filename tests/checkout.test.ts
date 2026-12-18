import { beforeEach, describe, expect, test, vi } from 'vitest'
import { as, db, emailsIn, firebaseAdminMock, post, stubHttp, type HttpCall } from './helpers/server'

vi.mock('@/lib/firebase-admin', () => firebaseAdminMock())

const { POST: checkout } = await import('@/app/api/checkout/route')

const item = { id: 'c1', productName: 'Padaria', productType: 'p1', projectName: 'Padaria da Ana', briefing: '', reference: '', prazo: '14dias', basePrice: 1000, finalPrice: 1000 }
const card = { holderName: 'ANA SILVA', number: '4111 1111 1111 1111', expiry: '12/35', ccv: '123' }
const holder = { postalCode: '90010-000', addressNumber: '10', phone: '(51) 99999-9999' }
const body = (extra: Record<string, unknown>) => ({ items: [item], couponCode: null, expectedTotal: 850, buyerName: 'Ana Silva', buyerCpf: '529.982.247-25', ...extra })
const cardBody = body({ method: 'card', card, holder, installments: 1 })
const pixBody = body({ method: 'pix' })

type Reply = { status?: number; json: unknown }
const approved: Reply = { json: { id: 'pay_1', status: 'CONFIRMED' } }
const declined: Reply = { status: 400, json: { errors: [{ description: 'Transação não autorizada.' }] } }

let calls: HttpCall[]
let charge: () => Reply
let customer: () => Reply
const chargesIn = () => calls.filter((c) => c.method === 'POST' && c.url.endsWith('/payments'))
const pay = (payload: unknown, uid = 'ana', ip?: string) => checkout(post('/api/checkout', payload, as(uid, ip)))

beforeEach(() => {
  db.clear()
  db.seed('products/p1', { name: 'Padaria', price: 100_000 })
  db.seed('users/ana', { name: 'Ana', email: 'ana@exemplo.com' })
  vi.stubEnv('ASAAS_API_KEY', '$aact_hmlg_teste')
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  vi.stubEnv('TEAM_EMAIL', 'equipe@exemplo.com')
  charge = () => approved
  customer = () => ({ json: { data: [{ id: 'cus_1' }] } })
  calls = stubHttp([
    [/^GET .*\/customers/, () => customer()],
    [/^POST .*\/customers$/, () => ({ status: 400, json: { errors: [{ description: 'O CPF informado é inválido.' }] } })],
    [/^POST .*\/payments$/, () => charge()],
    [/^GET .*\/pixQrCode$/, () => ({ json: { encodedImage: 'img', payload: 'copia', expirationDate: '2027-01-01' } })],
    [/^POST .*\/checkouts$/, () => ({ json: { id: 'sessao-1', link: 'https://asaas.exemplo/c/1' } })],
    [/resend/, () => ({ json: { id: 'email' } })],
  ])
})

describe('pedido criado no checkout', () => {
  test('PIX nasce como não pago, com o produto identificado', async () => {
    charge = () => ({ json: { id: 'pay_pix', status: 'PENDING' } })
    expect((await pay(pixBody)).status).toBe(200)
    expect(db.list('orders')).toMatchObject([
      { userId: 'ana', productId: 'p1', status: 'pending_payment', paymentStatus: 'pending', projectStage: 'pending_payment', checkoutId: 'pay_pix' },
    ])
    expect(emailsIn(calls)).toHaveLength(0)
  })

  test('parcelado guarda o id do parcelamento', async () => {
    charge = () => ({ json: { id: 'pay_1', status: 'CONFIRMED', installment: 'ins_1' } })
    await pay({ ...cardBody, installments: 3 })
    expect(db.list('orders')).toMatchObject([{ checkoutId: 'pay_1', installmentId: 'ins_1', installments: 3 }])
  })

  test('cartão aprovado libera o projeto e avisa', async () => {
    const res = await pay(cardBody)
    expect(await res.json()).toEqual({ status: 'paid' })
    expect(db.list('orders')).toMatchObject([{ paymentStatus: 'paid', projectStage: 'briefing', price: 850 }])
    expect(emailsIn(calls)).toHaveLength(2)
  })

  test('compra reembolsada não devolve o desconto de primeira compra', async () => {
    db.seed('orders/velho', { userId: 'ana', status: 'aguardando', paymentStatus: 'refunded' })
    expect((await pay(cardBody)).status).toBe(409)
    expect((await pay({ ...cardBody, expectedTotal: 1000 })).status).toBe(200)
  })
})

describe('limite de tentativas', () => {
  beforeEach(() => {
    charge = () => declined
  })

  test('cartão: a sexta tentativa em 15 minutos é barrada antes do Asaas', async () => {
    for (let i = 0; i < 5; i++) expect((await pay(cardBody)).status).toBe(402)
    const blocked = await pay(cardBody)
    expect(blocked.status).toBe(429)
    expect((await blocked.json()).error).toMatch(/tentativas/i)
    expect(chargesIn()).toHaveLength(5)
    expect(db.list('orders')).toHaveLength(0)
  })

  test('a janela expira e o cliente volta a poder pagar', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-17T12:00:00Z') })
    try {
      for (let i = 0; i < 6; i++) await pay(cardBody)
      vi.setSystemTime(new Date('2026-12-17T12:15:01Z'))
      expect((await pay(cardBody)).status).toBe(402)
    } finally {
      vi.useRealTimers()
    }
  })

  test('trocar de conta no mesmo IP não contorna o limite', async () => {
    for (let i = 0; i < 15; i++) expect((await pay(cardBody, `conta${i}`)).status).toBe(402)
    expect((await pay(cardBody, 'conta-nova')).status).toBe(429)
    expect((await pay(cardBody, 'outra-pessoa', '198.51.100.7')).status).toBe(402)
  })

  test('tentativas simultâneas também contam', async () => {
    const statuses = (await Promise.all(Array.from({ length: 8 }, () => pay(cardBody)))).map((r) => r.status)
    expect(statuses.filter((s) => s === 402)).toHaveLength(5)
    expect(statuses.filter((s) => s === 429)).toHaveLength(3)
  })

  test('onda de recusas desvia o cartão para o checkout do Asaas e avisa a equipe uma vez', async () => {
    for (let i = 0; i < 30; i++) expect((await pay(cardBody, `conta${i}`, `198.51.100.${i}`)).status).toBe(402)
    const alerts = emailsIn(calls).filter((e) => e.to === 'equipe@exemplo.com')
    expect(alerts).toHaveLength(1)

    const res = await pay(cardBody, 'cliente-real', '192.0.2.1')
    expect(await res.json()).toEqual({ url: 'https://asaas.exemplo/c/1' })
    expect(chargesIn()).toHaveLength(30)
  })

  test('dados inválidos ou preço divergente não gastam tentativa', async () => {
    for (let i = 0; i < 8; i++) {
      expect((await pay({ ...cardBody, card: { ...card, number: '1' } })).status).toBe(400)
      expect((await pay({ ...cardBody, expectedTotal: 1 })).status).toBe(409)
    }
    expect((await pay(cardBody)).status).toBe(402)
  })

  test('CPF recusado pelo Asaas não conta como cartão recusado', async () => {
    customer = () => ({ json: { data: [] } })
    for (let i = 0; i < 30; i++) {
      const res = await pay(cardBody, `conta${i}`, `198.51.100.${i}`)
      expect((await res.json()).error).toBe('O CPF informado é inválido.')
    }
    customer = () => ({ json: { data: [{ id: 'cus_1' }] } })
    charge = () => approved
    expect(await (await pay(cardBody, 'cliente-real', '192.0.2.1')).json()).toEqual({ status: 'paid' })
  })

  test('PIX: dez cobranças por hora', async () => {
    charge = () => ({ json: { id: 'pay_pix', status: 'PENDING' } })
    for (let i = 0; i < 10; i++) expect((await pay(pixBody)).status).toBe(200)
    expect((await pay(pixBody)).status).toBe(429)
  })

  test('o IP não é guardado em texto', async () => {
    await pay(cardBody)
    expect(db.list('rateLimits').length).toBeGreaterThan(0)
    expect(JSON.stringify(db.list('rateLimits'))).not.toContain('203.0.113.1')
  })
})
