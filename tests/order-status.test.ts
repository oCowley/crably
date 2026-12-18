import { describe, expect, test } from 'vitest'
import { adminOrderPatch, adminStatusOf, customerGroupOf, orderGroupOf, paymentOf, productIdOf, stageOf, usedFirstPurchase } from '@/lib/order-status'

const unpaid = { status: 'pending_payment' }
const paid = { status: 'aguardando', paymentStatus: 'paid', projectStage: 'briefing' }

describe('paymentOf', () => {
  test('pedido do checkout ainda não pago é pendente', () => {
    expect(paymentOf(unpaid)).toBe('pending')
  })

  test('pedido antigo sem paymentStatus, já liberado, é pago', () => {
    expect(paymentOf({ status: 'aguardando' })).toBe('paid')
    expect(paymentOf({ projectStatus: 'in_progress' })).toBe('paid')
  })

  test('editar o status interno não transforma pedido pendente em pago', () => {
    expect(paymentOf({ status: 'pending_payment', projectStatus: 'queued' })).toBe('pending')
  })

  test('paymentStatus gravado prevalece', () => {
    expect(paymentOf({ status: 'aguardando', paymentStatus: 'refunded' })).toBe('refunded')
    expect(paymentOf({ status: 'pending_payment', paymentStatus: 'paid' })).toBe('paid')
  })

  test('sem nenhuma evidência de pagamento, não libera', () => {
    expect(paymentOf({})).toBe('pending')
    expect(paymentOf({ paymentStatus: 'qualquer' })).toBe('pending')
  })
})

describe('stageOf', () => {
  test('pedido não pago fica em pending_payment mesmo com etapa gravada', () => {
    expect(stageOf(unpaid)).toBe('pending_payment')
    expect(stageOf({ ...unpaid, projectStage: 'agendamento' })).toBe('pending_payment')
    expect(stageOf({ ...unpaid, paymentStatus: 'failed' })).toBe('pending_payment')
  })

  test('pedido pago sem etapa começa no briefing', () => {
    expect(stageOf({ status: 'aguardando' })).toBe('briefing')
    expect(stageOf({ paymentStatus: 'paid', projectStage: 'pending_payment' })).toBe('briefing')
  })

  test('pedido pago mantém a etapa gravada', () => {
    expect(stageOf({ ...paid, projectStage: 'em_revisao' })).toBe('em_revisao')
  })
})

describe('adminStatusOf', () => {
  test('não pago nunca aparece na fila', () => {
    expect(adminStatusOf(unpaid)).toBe('pending_payment')
    expect(adminStatusOf({ ...unpaid, projectStatus: 'queued' })).toBe('pending_payment')
  })

  test('pago sem status, ou com status de pagamento velho, vai para a fila', () => {
    expect(adminStatusOf(paid)).toBe('queued')
    expect(adminStatusOf({ ...paid, projectStatus: 'pending_payment' })).toBe('queued')
  })

  test('projeto entregue pelo dev conta como entregue', () => {
    expect(adminStatusOf({ ...paid, projectStage: 'entregue', projectStatus: 'in_progress' })).toBe('delivered')
    expect(adminStatusOf({ ...paid, projectStage: 'entregue', projectStatus: 'completed' })).toBe('completed')
  })
})

describe('orderGroupOf', () => {
  test('separa ativos, não pagos e encerrados', () => {
    expect(orderGroupOf(paid)).toBe('active')
    expect(orderGroupOf(unpaid)).toBe('unpaid')
    expect(orderGroupOf({ ...unpaid, paymentStatus: 'failed' })).toBe('unpaid')
    expect(orderGroupOf({ ...paid, paymentStatus: 'refunded' })).toBe('closed')
    expect(orderGroupOf({ ...paid, paymentStatus: 'disputed' })).toBe('closed')
    expect(orderGroupOf({ ...paid, cancelledAt: new Date() })).toBe('closed')
  })
})

describe('customerGroupOf', () => {
  const now = new Date('2026-12-17T12:00:00Z')
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86_400_000)

  test('checkout abandonado some depois de 7 dias', () => {
    expect(customerGroupOf(unpaid, daysAgo(1), now)).toBe('unpaid')
    expect(customerGroupOf(unpaid, daysAgo(8), now)).toBe('hidden')
  })

  test('cancelado sem pagamento some; cancelado pago continua visível', () => {
    expect(customerGroupOf({ ...unpaid, cancelledAt: now }, daysAgo(1), now)).toBe('hidden')
    expect(customerGroupOf({ ...paid, cancelledAt: now }, daysAgo(30), now)).toBe('closed')
  })

  test('projeto pago nunca some por idade', () => {
    expect(customerGroupOf(paid, daysAgo(400), now)).toBe('active')
  })
})

describe('usedFirstPurchase', () => {
  test('checkout abandonado ou recusado não gasta o desconto', () => {
    expect(usedFirstPurchase(unpaid)).toBe(false)
    expect(usedFirstPurchase({ ...unpaid, paymentStatus: 'failed' })).toBe(false)
  })

  test('compra paga gasta, mesmo reembolsada ou contestada', () => {
    expect(usedFirstPurchase(paid)).toBe(true)
    expect(usedFirstPurchase({ ...paid, paymentStatus: 'refunded' })).toBe(true)
    expect(usedFirstPurchase({ ...paid, paymentStatus: 'disputed' })).toBe(true)
  })
})

test('productIdOf lê o campo novo e o antigo', () => {
  expect(productIdOf({ productId: 'a', productType: 'b' })).toBe('a')
  expect(productIdOf({ productType: 'b' })).toBe('b')
  expect(productIdOf({})).toBe('')
})

describe('adminOrderPatch', () => {
  const paidRow = { payment: 'paid', status: 'queued', stage: 'briefing' } as const
  const unpaidRow = { payment: 'pending', status: 'pending_payment', stage: 'pending_payment' } as const

  test('edição comum grava só o que o admin mudou', () => {
    expect(adminOrderPatch('paid', paidRow, { ...paidRow, status: 'in_progress' })).toEqual({ projectStatus: 'in_progress' })
    expect(adminOrderPatch('paid', paidRow, paidRow)).toEqual({})
  })

  test('pedido não pago não recebe etapa nem status', () => {
    expect(adminOrderPatch('pending', unpaidRow, unpaidRow)).toEqual({})
  })

  test('marcar como pago libera o projeto no briefing', () => {
    const patch = adminOrderPatch('pending', unpaidRow, { payment: 'paid', status: 'queued', stage: 'briefing' })
    expect(patch).toEqual({ paymentStatus: 'paid', status: 'aguardando', projectStatus: 'queued', projectStage: 'briefing' })
    expect(stageOf({ status: 'pending_payment', ...patch })).toBe('briefing')
    expect(orderGroupOf({ status: 'pending_payment', ...patch })).toBe('active')
  })

  test('marcar como pago um pedido que o webhook liberou com a tela aberta não volta o cliente ao briefing', () => {
    expect(adminOrderPatch('paid', unpaidRow, { payment: 'paid', status: 'queued', stage: 'briefing' })).toEqual({})
  })

  test('marcar como reembolsado encerra e guarda a etapa', () => {
    expect(adminOrderPatch('paid', paidRow, { ...paidRow, payment: 'refunded' })).toEqual({ paymentStatus: 'refunded' })
  })
})
