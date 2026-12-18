import type { PaymentStatus, ProjectStage, ProjectStatus } from '@/types'

/**
 * Única fonte para "este pedido está pago?" e "em que etapa ele está?".
 * Servidor e telas leem o documento `orders` por aqui: pedidos de épocas
 * diferentes gravaram campos diferentes, e ler direto já fez pedido sem
 * pagamento aparecer como projeto ativo.
 */
export interface OrderStatusFields {
  /** Campo do checkout: 'pending_payment' → 'aguardando' quando o pagamento entra. */
  status?: unknown
  paymentStatus?: unknown
  projectStage?: unknown
  projectStatus?: unknown
  cancelledAt?: unknown
  productId?: unknown
  productType?: unknown
}

const PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'paid', 'failed', 'refunded', 'disputed']

/** Checkout abandonado some do painel do cliente depois deste prazo. */
const UNPAID_VISIBLE_DAYS = 7

export function paymentOf(order: OrderStatusFields): PaymentStatus {
  if (PAYMENT_STATUSES.includes(order.paymentStatus as PaymentStatus)) return order.paymentStatus as PaymentStatus
  // Pedidos sem paymentStatus. `status` vem antes de `projectStatus` porque a edição
  // no admin grava projectStatus sem que o pagamento tenha entrado.
  const legacy = order.status ?? order.projectStatus
  return typeof legacy === 'string' && legacy !== 'pending_payment' ? 'paid' : 'pending'
}

const neverPaid = (order: OrderStatusFields) => ['pending', 'failed'].includes(paymentOf(order))

export function isCancelled(order: OrderStatusFields): boolean {
  return Boolean(order.cancelledAt)
}

/** Etapa que o cliente vê. Sem pagamento não há etapa, mesmo que uma esteja gravada. */
export function stageOf(order: OrderStatusFields): ProjectStage {
  if (neverPaid(order)) return 'pending_payment'
  const stage = order.projectStage as ProjectStage | undefined
  return !stage || stage === 'pending_payment' ? 'briefing' : stage
}

/** Status interno (admin). */
export function adminStatusOf(order: OrderStatusFields): ProjectStatus {
  if (neverPaid(order)) return 'pending_payment'
  const status = order.projectStatus as ProjectStatus | undefined
  // O dev entrega pela etapa; o status interno pode ter ficado para trás
  if (order.projectStage === 'entregue' && status !== 'completed') return 'delivered'
  return !status || status === 'pending_payment' ? 'queued' : status
}

/** active = projeto em produção; unpaid = esperando pagamento; closed = cancelado, reembolsado ou contestado. */
export type OrderGroup = 'active' | 'unpaid' | 'closed'

export function orderGroupOf(order: OrderStatusFields): OrderGroup {
  if (isCancelled(order)) return 'closed'
  if (neverPaid(order)) return 'unpaid'
  return paymentOf(order) === 'paid' ? 'active' : 'closed'
}

/** Como o pedido aparece para o cliente; 'hidden' = não mostrar. */
export function customerGroupOf(order: OrderStatusFields, createdAt: Date, now: Date = new Date()): OrderGroup | 'hidden' {
  const group = orderGroupOf(order)
  if (!neverPaid(order)) return group
  const expired = now.getTime() - createdAt.getTime() > UNPAID_VISIBLE_DAYS * 86_400_000
  return group === 'closed' || expired ? 'hidden' : 'unpaid'
}

/**
 * Este pedido gasta o desconto de primeira compra? Checkout abandonado ou recusado não.
 * O carrinho e o servidor precisam usar a mesma regra, senão o total diverge (409).
 */
export function usedFirstPurchase(order: OrderStatusFields): boolean {
  return !neverPaid(order)
}

/** Id do produto; pedidos até dez/2026 guardavam só em `productType`. */
export function productIdOf(order: OrderStatusFields): string {
  return String(order.productId || order.productType || '')
}

export interface AdminOrderFields {
  payment: PaymentStatus
  status: ProjectStatus
  stage: ProjectStage
}

/**
 * O que a edição do admin grava: só o que ele mudou no formulário. `live` é o pagamento
 * lido do banco na hora de salvar, porque o webhook pode ter liberado o pedido com a
 * tela aberta, e o cliente já ter avançado de etapa.
 */
export function adminOrderPatch(live: PaymentStatus, loaded: AdminOrderFields, edit: AdminOrderFields): Record<string, string> {
  const patch: Record<string, string> = {}
  const target = edit.payment !== loaded.payment ? edit.payment : live
  if (target !== live) patch.paymentStatus = target
  // Sem pagamento, etapa e status são derivados: gravá-los ressuscitaria o pedido como projeto
  if (neverPaid({ paymentStatus: target })) return patch
  if (neverPaid({ paymentStatus: live })) {
    return { ...patch, status: 'aguardando', projectStatus: edit.status === 'pending_payment' ? 'queued' : edit.status, projectStage: edit.stage === 'pending_payment' ? 'briefing' : edit.stage }
  }
  // Pago enquanto a tela mostrava "não pago": o admin não viu a etapa real
  if (neverPaid({ paymentStatus: loaded.payment })) return patch
  if (edit.status !== loaded.status) patch.projectStatus = edit.status
  if (edit.stage !== loaded.stage) patch.projectStage = edit.stage
  return patch
}
