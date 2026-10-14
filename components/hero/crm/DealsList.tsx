'use client'

import { X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { DEALS, STAGES, STAGE_PROB, fmt, stageIndex, type StageKey } from './data'

const VISIBLE = 4

function initials(name: string) {
  const [a, b] = name.replace('&', '').split(/\s+/)
  return `${a?.[0] ?? ''}${b?.[0] ?? ''}`.toUpperCase()
}

function when(days: number) {
  if (days === 0) return 'hoje'
  if (days === 1) return 'ontem'
  return `há ${days} d`
}

interface Props {
  days: number
  stage: StageKey | null
  onClearStage: () => void
  sort: 'valor' | 'recentes'
  onSort: (s: 'valor' | 'recentes') => void
  className?: string
}

/** Negócios do período, filtrados pelo estágio do funil e ordenáveis. */
export function DealsList({ days, stage, onClearStage, sort, onSort, className }: Props) {
  const rows = DEALS.filter((d) => d.daysAgo < days && (!stage || d.stage === stage)).sort((a, b) => (sort === 'valor' ? b.value - a.value : a.daysAgo - b.daysAgo))
  const stageLabel = STAGES.find((s) => s.key === stage)?.label

  return (
    <section className={cn('fx-card flex flex-col p-3.5', className)} aria-labelledby="fx-deals-title">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <p id="fx-deals-title" className="text-xs font-semibold text-(--fx-text)">Negócios</p>
          <span className="rounded-full bg-(--fx-hover) px-1.5 py-px text-[10px] font-semibold tabular-nums text-(--fx-text-2)">{rows.length}</span>
          {stageLabel && (
            <button
              type="button"
              onClick={onClearStage}
              className="inline-flex items-center gap-1 rounded-full border border-(--fx-accent-line) bg-(--fx-accent-soft) py-px pl-2 pr-1 text-[10px] font-medium text-(--fx-text) outline-none focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)"
              aria-label={`Remover filtro ${stageLabel}`}
            >
              {stageLabel}
              <X size={10} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="flex shrink-0 rounded-md border border-(--fx-line) p-0.5" role="group" aria-label="Ordenar negócios">
          {(['valor', 'recentes'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => onSort(s)}
              className={cn(
                'rounded-[4px] px-1.5 py-0.5 text-[10px] font-medium capitalize outline-none transition-colors focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)',
                sort === s ? 'bg-(--fx-card-hi) text-(--fx-text)' : 'text-(--fx-muted) hover:text-(--fx-text-2)'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="my-auto py-6 text-center text-[11px] text-(--fx-muted)">Nenhum negócio neste estágio no período.</p>
      ) : (
        <ul className="mt-1.5 divide-y divide-(--fx-line)">
          {rows.slice(0, VISIBLE).map((d) => {
            const prob = STAGE_PROB[d.stage]
            return (
              <li key={d.id} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-2.5 py-1.5">
                <span className="grid h-6 w-6 place-items-center rounded-md border border-(--fx-line) bg-(--fx-card-hi) text-[9px] font-semibold text-(--fx-text-2)" aria-hidden="true">
                  {initials(d.company)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-medium text-(--fx-text)">{d.company}</span>
                  <span className="flex items-center gap-1 text-[10px] text-(--fx-muted)">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-[2px]" style={{ background: `var(--fx-stage-${stageIndex(d.stage) + 1})` }} aria-hidden="true" />
                    <span className="truncate">
                      {STAGES[stageIndex(d.stage)].label}, {d.owner}, {when(d.daysAgo)}
                    </span>
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-[11px] font-semibold tabular-nums text-(--fx-text)">{fmt.brlCompact(d.value)}</span>
                  <span className="mt-1 block h-1 w-12 overflow-hidden rounded-full bg-(--fx-grid)" role="img" aria-label={`Probabilidade de fechamento ${prob}%`}>
                    <span className="block h-full rounded-full bg-(--fx-series)" style={{ width: `${prob}%` }} />
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      )}
      {rows.length > VISIBLE && <p className="mt-auto pt-1.5 text-[10px] text-(--fx-muted)">Mostrando {VISIBLE} de {rows.length}</p>}
    </section>
  )
}
