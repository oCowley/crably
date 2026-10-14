'use client'

import { useState } from 'react'
import { ChartNoAxesColumn, ChartSpline, Kanban, LayoutDashboard, Settings, Table2, Target, Users, Wallet, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { DATA, METRICS, METRIC_KEYS, PERIODS, type MetricKey, type PeriodKey, type StageKey } from './data'
import { DealsList } from './DealsList'
import { Funnel } from './Funnel'
import { KpiTile } from './KpiTile'
import { TrendChart, TrendTable } from './TrendChart'

const METRIC_ICON: Record<MetricKey, LucideIcon> = {
  receita: Wallet,
  clientes: Users,
  conversao: Target,
  ticket: ChartNoAxesColumn,
}

/** Trilho lateral só de ambientação (não navega): fica oculto para leitores de tela. */
function Rail() {
  const icons = [LayoutDashboard, Users, Wallet, Kanban]
  return (
    <div className="hidden w-14 shrink-0 flex-col items-center gap-1.5 border-r border-(--fx-line) py-4 @2xl:flex" aria-hidden="true">
      <span
        className="mb-3 grid h-8 w-8 place-items-center rounded-lg text-sm font-bold text-(--fx-on-accent)"
        style={{ background: 'linear-gradient(135deg, #FF7A3D, var(--fx-accent) 55%, #C24000)' }}
      >
        V
      </span>
      {icons.map((Icon, i) => (
        <span key={i} className={cn('grid h-9 w-9 place-items-center rounded-lg', i === 0 ? 'bg-(--fx-accent-soft) text-(--fx-accent)' : 'text-(--fx-muted)')}>
          <Icon size={16} />
        </span>
      ))}
      <span className="mt-auto grid h-9 w-9 place-items-center rounded-lg text-(--fx-muted)">
        <Settings size={16} />
      </span>
    </div>
  )
}

function PeriodSwitch({ value, onChange }: { value: PeriodKey; onChange: (p: PeriodKey) => void }) {
  const index = PERIODS.findIndex((p) => p.key === value)
  return (
    <div className="relative grid shrink-0 grid-cols-4 rounded-lg border border-(--fx-line) bg-(--fx-card) p-0.5" role="group" aria-label="Período">
      <span
        className="absolute inset-y-0.5 left-0.5 w-[calc((100%-4px)/4)] rounded-md bg-(--fx-card-hi) ring-1 ring-(--fx-line-strong) transition-transform motion-snappy"
        style={{ transform: `translateX(${index * 100}%)` }}
        aria-hidden="true"
      />
      {PERIODS.map((p) => (
        <button
          key={p.key}
          type="button"
          aria-pressed={p.key === value}
          aria-label={p.name}
          onClick={() => onChange(p.key)}
          className={cn(
            'relative rounded-md px-2.5 py-1 text-[11px] font-semibold tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)',
            p.key === value ? 'text-(--fx-text)' : 'text-(--fx-muted) hover:text-(--fx-text-2)'
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  )
}

/**
 * Mini dashboard financeiro de um CRM fictício ("Vértice"), usado no hero como
 * amostra do tipo de painel que entregamos. Visual próprio (fintech escuro),
 * fora do neo-brutalismo do site. O filtro de período fica no topo e vale para
 * tudo abaixo dele; clicar num indicador troca a métrica do gráfico; clicar
 * num estágio do funil filtra os negócios.
 */
export function CrmDashboard({ className }: { className?: string }) {
  const [period, setPeriod] = useState<PeriodKey>('30d')
  const [metric, setMetric] = useState<MetricKey>('receita')
  const [showPrev, setShowPrev] = useState(true)
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const [stage, setStage] = useState<StageKey | null>(null)
  const [sort, setSort] = useState<'valor' | 'recentes'>('valor')

  const data = DATA[period]
  const meta = METRICS[metric]
  const periodMeta = PERIODS.find((p) => p.key === period) ?? PERIODS[1]

  return (
    <div className={cn('fx-root @container flex text-left font-sans', className)}>
      <Rail />

      <div className="min-w-0 flex-1 space-y-3 p-3.5 @md:p-4 @2xl:p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] font-medium uppercase tracking-[0.14em] text-(--fx-muted)">Vértice CRM / Financeiro</p>
            <p className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-(--fx-text) @md:text-base">
              Visão geral
              <span className="hidden items-center gap-1.5 rounded-full border border-(--fx-accent-line) bg-(--fx-accent-soft) px-2 py-px text-[10px] font-medium text-(--fx-accent-text) @lg:inline-flex">
                <span className="relative h-1.5 w-1.5" aria-hidden="true">
                  <span className="fx-ping absolute inset-0 rounded-full bg-(--fx-accent)" />
                  <span className="relative block h-1.5 w-1.5 rounded-full bg-(--fx-accent)" />
                </span>
                Ao vivo
              </span>
            </p>
          </div>
          <PeriodSwitch value={period} onChange={setPeriod} />
        </div>

        <div className="grid grid-cols-2 gap-2.5 @xl:grid-cols-4" role="group" aria-label="Indicadores: selecione um para ver no gráfico">
          {METRIC_KEYS.map((key) => (
            <KpiTile
              key={key}
              label={METRICS[key].label}
              icon={METRIC_ICON[key]}
              kpi={data.kpis[key]}
              spark={data.series[key].current}
              format={METRICS[key].format}
              selected={metric === key}
              onSelect={() => setMetric(key)}
            />
          ))}
        </div>

        <section className="fx-card p-3.5 @2xl:p-4" aria-labelledby="fx-chart-title">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
            <div className="min-w-0">
              <p id="fx-chart-title" className="text-xs font-semibold text-(--fx-text)">{meta.label}</p>
              <p className="text-[11px] text-(--fx-muted)">{periodMeta.name} vs período anterior</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-flex items-center gap-1.5 px-1.5 text-[11px] text-(--fx-text-2)">
                <span className="h-0.5 w-3 rounded-full bg-(--fx-series)" aria-hidden="true" />
                Atual
              </span>
              <button
                type="button"
                aria-pressed={showPrev}
                onClick={() => setShowPrev((v) => !v)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] outline-none transition-colors hover:bg-(--fx-hover) focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)',
                  showPrev ? 'text-(--fx-text-2)' : 'text-(--fx-muted) line-through'
                )}
              >
                <span className={cn('h-0.5 w-3 rounded-full bg-(--fx-prev) transition-opacity', !showPrev && 'opacity-40')} aria-hidden="true" />
                Anterior
              </button>
              <span className="mx-1 h-4 w-px bg-(--fx-line)" aria-hidden="true" />
              <div className="flex rounded-md border border-(--fx-line) p-0.5" role="group" aria-label="Visualização">
                {(
                  [
                    ['chart', ChartSpline, 'Ver como gráfico'],
                    ['table', Table2, 'Ver como tabela'],
                  ] as const
                ).map(([key, Icon, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={view === key}
                    aria-label={label}
                    title={label}
                    onClick={() => setView(key)}
                    className={cn(
                      'grid h-6 w-6 place-items-center rounded-[4px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)',
                      view === key ? 'bg-(--fx-card-hi) text-(--fx-text)' : 'text-(--fx-muted) hover:text-(--fx-text-2)'
                    )}
                  >
                    <Icon size={13} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {view === 'chart' ? (
            <TrendChart
              series={data.series[metric]}
              label={`${meta.label}, ${periodMeta.name}`}
              format={meta.format}
              axis={meta.axis}
              zeroBased={meta.zeroBased}
              showPrev={showPrev}
              animKey={`${period}-${metric}`}
            />
          ) : (
            <TrendTable series={data.series[metric]} label={meta.label} format={meta.format} showPrev={showPrev} />
          )}
        </section>

        <div className="grid gap-3 @xl:grid-cols-[1.05fr_1fr]">
          <Funnel stages={data.funnel} selected={stage} onSelect={setStage} />
          <DealsList days={periodMeta.days} stage={stage} onClearStage={() => setStage(null)} sort={sort} onSort={setSort} className="hidden @xl:flex" />
        </div>
      </div>
    </div>
  )
}

export default CrmDashboard
