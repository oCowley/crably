'use client'

import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { ArrowDownRight, ArrowUpRight, Bell, PanelLeft, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import { Bars, DemoChip, Sparkline } from '../primitives'
import type { DemoProps } from '../types'
import { DATA, NAV, ORDERS, PERIODS, STATUS_CLASS, formatCompact, type Kpi, type Period } from './data'

function initials(name: string) {
  const [a, b] = name.split(' ')
  return `${a?.[0] ?? ''}${b?.[0] ?? ''}`.toUpperCase()
}

// @snippet:start
/** Tile de KPI: o número troca com AnimatePresence (slide + fade) quando o período muda. */
function KpiTile({ kpi, period }: { kpi: Kpi; period: Period }) {
  const up = kpi.delta >= 0
  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-muted">{kpi.label}</p>
        <Sparkline data={kpi.spark} className="text-(--demo-accent)" />
      </div>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-2 gap-y-1">
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={period}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={springs.snappy}
            className="text-lg font-bold tabular-nums tracking-tight @lg:text-xl @2xl:text-2xl"
          >
            {kpi.value}
          </m.p>
        </AnimatePresence>
        <span className={cn('inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums', up ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger')}>
          {up ? <ArrowUpRight size={12} aria-hidden="true" /> : <ArrowDownRight size={12} aria-hidden="true" />}
          {up ? '+' : ''}
          {kpi.delta.toLocaleString('pt-BR')}%
        </span>
      </div>
    </div>
  )
}

/** Seletor de período: a pill desliza entre os chips (layoutId compartilhado). */
function PeriodTabs({ period, onChange }: { period: Period; onChange: (p: Period) => void }) {
  return (
    <div className="flex gap-1" role="tablist" aria-label="Período">
      {PERIODS.map((p) => (
        <DemoChip key={p.key} selected={period === p.key} onClick={() => onChange(p.key)} layoutGroup="fluxo-period">
          {p.label}
        </DemoChip>
      ))}
    </div>
  )
}
// @snippet:end

export default function Demo({ device }: DemoProps) {
  const [period, setPeriod] = useState<Period>('30d')
  const [active, setActive] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const data = DATA[period]
  const current = NAV.find((n) => n.key === active) ?? NAV[0]

  return (
    <div className="flex min-h-full bg-background text-foreground" data-device={device}>
      <aside className={cn('hidden shrink-0 flex-col border-r border-border bg-surface transition-[width] motion-smooth @md:flex', collapsed ? 'w-14' : 'w-52')}>
        <div className="flex h-14 items-center gap-2 border-b border-border px-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--demo-accent) text-xs font-bold text-paper-fixed">F</span>
          {!collapsed && <span className="truncate font-semibold">Painel Fluxo</span>}
        </div>
        <nav className="flex flex-col gap-1 p-2" aria-label="Menu principal">
          {NAV.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActive(item.key)}
              aria-current={active === item.key ? 'page' : undefined}
              title={item.label}
              className={cn('relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-sm transition-colors', active === item.key ? 'text-(--demo-accent)' : 'text-secondary hover:text-foreground')}
            >
              {active === item.key && <m.span layoutId="fluxo-nav" className="absolute inset-0 rounded-lg bg-(--demo-accent)/10" transition={springs.snappy} aria-hidden="true" />}
              <item.icon size={16} className="relative shrink-0" aria-hidden="true" />
              {!collapsed && <span className="relative truncate">{item.label}</span>}
            </button>
          ))}
        </nav>
        <button type="button" onClick={() => setCollapsed((v) => !v)} className="mt-auto flex h-10 items-center gap-2 border-t border-border px-4 text-xs text-muted hover:text-foreground" aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'} aria-pressed={collapsed}>
          <PanelLeft size={14} aria-hidden="true" />
          {!collapsed && 'Recolher'}
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-border bg-surface px-4">
          <span className="font-semibold @md:hidden">Fluxo</span>
          <div className="hidden items-center gap-2 rounded-lg border border-border bg-inset px-2.5 text-xs text-muted @md:flex">
            <Search size={13} aria-hidden="true" />
            <span className="py-1.5">Buscar pedidos, clientes</span>
          </div>
          <span className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted" aria-label="Notificações">
            <Bell size={14} aria-hidden="true" />
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-(--demo-accent)/15 text-xs font-bold text-(--demo-accent)" aria-label="Usuário RM">RM</span>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-border bg-surface px-2 py-1.5 @md:hidden" aria-label="Menu">
          {NAV.map((item) => (
            <button key={item.key} type="button" onClick={() => setActive(item.key)} aria-current={active === item.key ? 'page' : undefined} aria-label={item.label} className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', active === item.key ? 'bg-(--demo-accent)/10 text-(--demo-accent)' : 'text-secondary')}>
              <item.icon size={16} aria-hidden="true" />
            </button>
          ))}
        </nav>

        <main className="flex-1 space-y-4 p-4 @md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-bold tracking-tight">{current.label}</h1>
            {active === 'overview' && <PeriodTabs period={period} onChange={setPeriod} />}
          </div>

          {active !== 'overview' ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted">
              <current.icon size={22} aria-hidden="true" />
              Em breve neste demo.
            </div>
          ) : (
            <>
              <div className="grid gap-3 @md:grid-cols-3">
                {data.kpis.map((kpi) => (
                  <KpiTile key={kpi.label} kpi={kpi} period={period} />
                ))}
              </div>

              <div className="rounded-2xl border border-border bg-surface p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold">Receita por período</p>
                  <span className="text-xs text-muted">{PERIODS.find((p) => p.key === period)?.label}</span>
                </div>
                <Bars data={data.series} height={140} format={formatCompact} />
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                <p className="border-b border-border px-4 py-3 text-sm font-semibold">Últimos pedidos</p>
                <table className="w-full text-sm">
                  <thead className="text-left text-xs text-muted">
                    <tr>
                      <th className="px-4 py-2 font-medium">Cliente</th>
                      <th className="hidden px-4 py-2 font-medium @md:table-cell">Produto</th>
                      <th className="px-4 py-2 text-right font-medium">Valor</th>
                      <th className="px-4 py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {ORDERS.map((o) => (
                      <tr key={o.id}>
                        <td className="px-4 py-2.5">
                          <span className="flex items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-elevated text-[10px] font-bold text-secondary">{initials(o.customer)}</span>
                            <span className="truncate">{o.customer}</span>
                          </span>
                        </td>
                        <td className="hidden px-4 py-2.5 text-secondary @md:table-cell">{o.product}</td>
                        <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">R$ {o.value}</td>
                        <td className="px-4 py-2.5">
                          <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', STATUS_CLASS[o.status])}>{o.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
