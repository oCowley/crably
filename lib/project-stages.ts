import type { ProjectStage } from '@/types'

/** Ordem canônica das etapas do projeto (inclui pending_payment na posição 0). */
export const STAGE_ORDER: ProjectStage[] = [
  'pending_payment',
  'briefing',
  'agendamento',
  'meet_confirmado',
  'em_desenvolvimento',
  'em_revisao',
  'aguardando_dominio',
  'entregue',
]

/** Etapas visíveis para o cliente (sem o estado de pagamento). */
export const CUSTOMER_STAGES: ProjectStage[] = STAGE_ORDER.filter((s) => s !== 'pending_payment')

export function stageIndex(stage: ProjectStage): number {
  return STAGE_ORDER.indexOf(stage)
}

const PROGRESS: Record<ProjectStage, number> = {
  pending_payment: 0,
  briefing: 10,
  agendamento: 20,
  meet_confirmado: 30,
  em_desenvolvimento: 55,
  em_revisao: 75,
  aguardando_dominio: 88,
  entregue: 100,
}

export function getProgressPercent(stage: ProjectStage): number {
  return PROGRESS[stage] ?? 0
}

export function isStageDone(stage: ProjectStage, current: ProjectStage): boolean {
  return stageIndex(stage) < stageIndex(current)
}
