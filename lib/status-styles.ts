import type { PaymentStatus, ProjectStage, ProjectStatus } from '@/types'

/**
 * Tons semânticos do design system v3. Só tokens, nunca paleta crua.
 * Regra de etapa: sun = sua vez (cliente), cobalt = nossa vez (Crably),
 * success = concluído, warning = bloqueado/pagamento pendente.
 */
export type StatusTone = 'brand' | 'cobalt' | 'sun' | 'success' | 'warning' | 'danger' | 'neutral'

export const STATUS_TONE_CLASSES: Record<StatusTone, string> = {
  brand: 'bg-brand/10 text-brand-ink border-brand/25',
  cobalt: 'bg-cobalt/10 text-cobalt border-cobalt/25',
  sun: 'bg-sun/15 text-sun-text border-sun/40',
  success: 'bg-success/10 text-success border-success/25',
  warning: 'bg-warning/10 text-warning border-warning/25',
  danger: 'bg-danger/10 text-danger border-danger/25',
  neutral: 'bg-elevated text-muted border-border',
}

/** Texto puro no tom (ícones, números). */
export const STATUS_TEXT_CLASSES: Record<StatusTone, string> = {
  brand: 'text-brand-ink',
  cobalt: 'text-cobalt',
  sun: 'text-sun-text',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  neutral: 'text-muted',
}

/** Fill sólido no tom (barras, dots, strips). */
export const STATUS_FILL_CLASSES: Record<StatusTone, string> = {
  brand: 'bg-brand',
  cobalt: 'bg-cobalt-fill',
  sun: 'bg-sun',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-faint',
}

export const PROJECT_STAGE_TONE: Record<ProjectStage, StatusTone> = {
  pending_payment: 'warning',
  briefing: 'sun',
  agendamento: 'sun',
  meet_confirmado: 'cobalt',
  em_desenvolvimento: 'cobalt',
  em_revisao: 'sun',
  aguardando_dominio: 'sun',
  entregue: 'success',
}

/** Tom da etapa considerando o pedido: revisão paga vira "nossa vez". */
export function stageTone(order: { projectStage: ProjectStage; revisionPaid?: boolean }): StatusTone {
  if (order.projectStage === 'em_revisao' && order.revisionPaid) return 'cobalt'
  return PROJECT_STAGE_TONE[order.projectStage]
}

/** Status legado (admin). */
export const LEGACY_STATUS_TONE: Record<ProjectStatus, StatusTone> = {
  pending_payment: 'warning',
  paid: 'cobalt',
  queued: 'neutral',
  assigned: 'cobalt',
  in_progress: 'cobalt',
  review: 'sun',
  delivered: 'brand',
  completed: 'success',
}

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, StatusTone> = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
  refunded: 'neutral',
  disputed: 'danger',
}

export type TicketStatus = 'aberto' | 'em_andamento' | 'resolvido'
export type TicketPriority = 'alta' | 'media' | 'baixa'
export type SlotState = 'livre' | 'aguardando_link' | 'confirmado' | 'concluido'
export type DevStatus = 'online' | 'ocupado' | 'offline'

export const TICKET_STATUS_TONE: Record<TicketStatus, StatusTone> = {
  aberto: 'brand',
  em_andamento: 'cobalt',
  resolvido: 'success',
}

export const PRIORITY_TONE: Record<TicketPriority, StatusTone> = {
  alta: 'danger',
  media: 'sun',
  baixa: 'neutral',
}

export const SLOT_TONE: Record<SlotState, StatusTone> = {
  livre: 'neutral',
  aguardando_link: 'sun',
  confirmado: 'cobalt',
  concluido: 'success',
}

export const DEV_STATUS_TONE: Record<DevStatus, StatusTone> = {
  online: 'success',
  ocupado: 'sun',
  offline: 'neutral',
}
