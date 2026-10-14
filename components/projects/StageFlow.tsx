'use client'

import { useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { Check, ChevronDown, Lock } from 'lucide-react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Sticker } from '@/components/ui/Sticker'
import { stageIndex } from '@/lib/project-stages'
import { springs } from '@/lib/motion'
import { cn } from '@/lib/cn'
import type { DashboardOrder, ProjectStage } from '@/types'
import { StageSummary } from './StageSummary'
import BriefingStage from './stages/BriefingStage'
import AgendamentoStage from './stages/AgendamentoStage'
import DesenvolvimentoStage from './stages/DesenvolvimentoStage'
import RevisaoStage from './stages/RevisaoStage'
import DominioStage from './stages/DominioStage'
import EntregaStage from './stages/EntregaStage'

export type StageProps = { order: DashboardOrder; active: boolean; done: boolean }

type StageItem = {
  id: 'briefing' | 'agendamento' | 'desenvolvimento' | 'revisao' | 'dominio' | 'entrega'
  keys: ProjectStage[]
  label: string
  component: (props: StageProps) => React.ReactNode
}

const STAGES: StageItem[] = [
  { id: 'briefing', keys: ['briefing'], label: 'Briefing', component: (p) => <BriefingStage {...p} /> },
  { id: 'agendamento', keys: ['agendamento', 'meet_confirmado'], label: 'Agendamento do meet', component: (p) => <AgendamentoStage {...p} /> },
  { id: 'desenvolvimento', keys: ['em_desenvolvimento'], label: 'Desenvolvimento', component: (p) => <DesenvolvimentoStage {...p} /> },
  { id: 'revisao', keys: ['em_revisao'], label: 'Revisão (opcional)', component: (p) => <RevisaoStage {...p} /> },
  { id: 'dominio', keys: ['aguardando_dominio'], label: 'Domínio', component: (p) => <DominioStage {...p} /> },
  { id: 'entrega', keys: ['entregue'], label: 'Entrega', component: (p) => <EntregaStage {...p} /> },
]

const isActive = (item: StageItem, current: ProjectStage) => item.keys.includes(current)
const isDone = (item: StageItem, current: ProjectStage) => item.keys.every((k) => stageIndex(k) < stageIndex(current))

/**
 * Accordion das etapas: a etapa ativa fica sempre aberta; etapas concluídas
 * abrem (uma por vez) com um resumo somente leitura; bloqueadas não abrem.
 * A altura anima com motion; sob reduced motion vira cross-fade.
 */
export default function StageFlow({ order }: { order: DashboardOrder }) {
  const [openDone, setOpenDone] = useState<StageItem['id'] | null>(null)
  const reduce = useReducedMotion()

  return (
    <ol className="space-y-3">
      {STAGES.map((item, i) => {
        const active = isActive(item, order.projectStage)
        const done = isDone(item, order.projectStage)
        const locked = !active && !done
        const open = active || (done && openDone === item.id)

        return (
          <li
            key={item.id}
            className={cn(
              'rounded-2xl border bg-surface transition-colors',
              active ? 'border-brand/30 shadow-glow-xs' : done ? 'border-success/25' : 'border-border'
            )}
          >
            <button
              type="button"
              onClick={() => done && setOpenDone((cur) => (cur === item.id ? null : item.id))}
              disabled={locked}
              aria-expanded={open}
              aria-disabled={locked || active}
              className={cn('flex w-full items-center gap-3 px-5 py-4 text-left', done && 'press cursor-pointer', (locked || active) && 'cursor-default')}
            >
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-sticker text-xs font-bold tabular-nums',
                  done && 'sticker sticker-success',
                  active && 'sticker sticker-brand',
                  locked && 'border border-border bg-elevated text-muted'
                )}
              >
                {done ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : locked ? <Lock size={12} aria-hidden="true" /> : i + 1}
              </span>
              <span className={cn('text-sm font-semibold', done ? 'text-secondary' : active ? 'text-foreground' : 'text-muted')}>{item.label}</span>
              <span className="ml-auto flex items-center gap-2">
                {done && (
                  <>
                    <StatusBadge tone="success" size="sm">
                      Concluído
                    </StatusBadge>
                    <ChevronDown size={14} className={cn('text-muted transition-transform motion-snappy', open && 'rotate-180')} aria-hidden="true" />
                  </>
                )}
                {active && (
                  <Sticker tone="brand" size="sm">
                    Etapa atual
                  </Sticker>
                )}
                {locked && <span className="type-small text-muted">Aguardando</span>}
              </span>
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <m.div
                  key="body"
                  initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={reduce ? { opacity: 1 } : { height: 'auto', opacity: 1, transition: springs.smooth }}
                  exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0, transition: springs.exit }}
                  className="overflow-hidden"
                >
                  <div className={cn('border-t px-5 pb-5 pt-4', active ? 'border-brand/15' : 'border-border')}>
                    {active ? item.component({ order, active, done }) : <StageSummary stageKey={item.id} order={order} />}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </li>
        )
      })}
    </ol>
  )
}
