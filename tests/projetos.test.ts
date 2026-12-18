import { beforeEach, describe, expect, test, vi } from 'vitest'
import { as, db, emailsIn, firebaseAdminMock, post, stubHttp, type HttpCall } from './helpers/server'

vi.mock('@/lib/firebase-admin', () => firebaseAdminMock())

const routes = {
  briefing: (await import('@/app/api/projetos/[id]/briefing/route')).POST,
  slot: (await import('@/app/api/projetos/[id]/slot/route')).POST,
  domain: (await import('@/app/api/projetos/[id]/domain/route')).POST,
  revision: (await import('@/app/api/projetos/[id]/revision/route')).POST,
}
type Step = keyof typeof routes

const TEAM = 'equipe@exemplo.com'
const card = { holderName: 'ANA SILVA', number: '4111 1111 1111 1111', expiry: '12/35', ccv: '123' }
const holder = { postalCode: '90010-000', addressNumber: '10', phone: '(51) 99999-9999' }
const payer = { buyerName: 'Ana Silva', buyerCpf: '529.982.247-25' }

const STEPS: Record<Step, { stage: string; body: Record<string, unknown> }> = {
  briefing: { stage: 'briefing', body: { notes: 'Quero laranja', references: ['https://exemplo.com'] } },
  slot: { stage: 'agendamento', body: { slotId: 's1' } },
  domain: { stage: 'aguardando_dominio', body: { domainName: 'padaria.com.br' } },
  revision: { stage: 'em_revisao', body: { method: 'card', card, holder, installments: 1, ...payer } },
}
const steps = Object.keys(STEPS) as Step[]

let calls: HttpCall[]
let charge: () => { status?: number; json: unknown }
const call = (step: Step, body = STEPS[step].body, uid = 'ana') =>
  routes[step](post(`/api/projetos/o1/${step}`, body, as(uid)), { params: Promise.resolve({ id: 'o1' }) })
const seedOrder = (extra: Record<string, unknown>) =>
  db.seed('orders/o1', { userId: 'ana', productName: 'Padaria', projectName: 'Padaria da Ana', price: 850, status: 'aguardando', paymentStatus: 'paid', ...extra })
const teamEmails = () => emailsIn(calls).filter((e) => e.to === TEAM)

beforeEach(() => {
  db.clear()
  db.seed('users/ana', { name: 'Ana', email: 'ana@exemplo.com' })
  db.seed('meetSlots/s1', { date: '2026-12-21', hour: '09:00', available: true })
  vi.stubEnv('ASAAS_API_KEY', '$aact_hmlg_teste')
  vi.stubEnv('RESEND_API_KEY', 're_teste')
  vi.stubEnv('TEAM_EMAIL', TEAM)
  charge = () => ({ json: { id: 'pay_rev', status: 'CONFIRMED' } })
  calls = stubHttp([
    [/^GET .*\/customers/, () => ({ json: { data: [{ id: 'cus_1' }] } })],
    [/^POST .*\/payments$/, () => charge()],
    [/resend/, () => ({ json: { id: 'email' } })],
  ])
})

describe.each(steps)('%s', (step) => {
  const { stage } = STEPS[step]

  test('é barrado sem pagamento, mesmo com a etapa gravada', async () => {
    seedOrder({ status: 'pending_payment', paymentStatus: 'pending', projectStage: stage })
    const before = db.read('orders/o1')
    expect((await call(step)).status).toBe(402)
    expect(db.read('orders/o1')).toEqual(before)
    expect(db.read('meetSlots/s1')).toMatchObject({ available: true })
  })

  test.each(['refunded', 'disputed'])('é barrado com pagamento %s', async (paymentStatus) => {
    seedOrder({ paymentStatus, projectStage: stage })
    expect((await call(step)).status).toBe(409)
  })

  test('é barrado em pedido cancelado', async () => {
    seedOrder({ projectStage: stage, cancelledAt: new Date() })
    expect((await call(step)).status).toBe(409)
  })

  test('é barrado fora da sua etapa', async () => {
    seedOrder({ projectStage: 'em_desenvolvimento' })
    expect((await call(step)).status).toBe(409)
    expect(db.read('orders/o1')).toMatchObject({ projectStage: 'em_desenvolvimento' })
  })

  test('é barrado para quem não é dono', async () => {
    seedOrder({ projectStage: stage })
    expect((await call(step, STEPS[step].body, 'bruno')).status).toBe(403)
  })

  test('funciona na etapa certa e avisa a equipe', async () => {
    seedOrder({ projectStage: stage })
    expect((await call(step)).status).toBe(200)
    expect(teamEmails()).toHaveLength(1)
  })
})

test('briefing de pedido pago antigo, sem etapa gravada, avança para o agendamento', async () => {
  seedOrder({})
  expect((await call('briefing')).status).toBe(200)
  expect(db.read('orders/o1')).toMatchObject({ projectStage: 'agendamento', briefingNotes: 'Quero laranja' })
})

test('aviso do horário traz dia e hora', async () => {
  seedOrder({ projectStage: 'agendamento' })
  await call('slot')
  expect(teamEmails()[0].text).toMatch(/21\/12\/2026.*09:00/)
})

describe('pagamento da revisão', () => {
  test('tem o mesmo limite de tentativas do checkout', async () => {
    charge = () => ({ status: 400, json: { errors: [{ description: 'Não autorizada.' }] } })
    seedOrder({ projectStage: 'em_revisao' })
    for (let i = 0; i < 5; i++) expect((await call('revision')).status).toBe(402)
    expect((await call('revision')).status).toBe(429)
  })

  test('revisão reembolsada pode ser contratada de novo', async () => {
    seedOrder({ projectStage: 'em_revisao', revisionPaid: false, revisionPaymentStatus: 'refunded', revisionCheckoutId: 'pay_velho' })
    expect((await call('revision')).status).toBe(200)
    expect(db.read('orders/o1')).toMatchObject({ revisionPaid: true, revisionPaymentStatus: 'paid', revisionCheckoutId: 'pay_rev' })
  })
})
