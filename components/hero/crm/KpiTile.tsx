'use client'

import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Sparkline } from '@/components/demos/primitives/Sparkline'
import { cn } from '@/lib/cn'
import { fmt, type Kpi } from './data'
import { useTween } from './useTween'

export function Delta({ value, className }: { value: number; className?: string }) {
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums', up ? 'text-(--fx-up)' : 'text-(--fx-down)', className)}>
      <Icon size={12} strokeWidth={2.5} aria-hidden="true" />
      {fmt.delta(value)}
      <span className="sr-only"> em relação ao período anterior</span>
    </span>
  )
}

interface Props {
  label: string
  icon: LucideIcon
  kpi: Kpi
  spark: number[]
  format: (n: number) => string
  selected: boolean
  onSelect: () => void
}

/** Indicador clicável: seleciona a métrica do gráfico principal. O número interpola ao trocar o período. */
export function KpiTile({ label, icon: Icon, kpi, spark, format, selected, onSelect }: Props) {
  const value = useTween(kpi.value)
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'group relative overflow-hidden rounded-xl border p-3 text-left outline-none transition-[border-color,background-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)',
        selected
          ? 'border-(--fx-accent-line) bg-(--fx-accent-soft) shadow-[0_10px_30px_-14px_rgba(16,167,160,0.7)]'
          : 'border-(--fx-line) bg-(--fx-card) hover:border-(--fx-line-strong) hover:bg-(--fx-card-hi)'
      )}
    >
      {selected && (
        <span
          className="absolute inset-x-3 top-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, var(--fx-accent), transparent)' }}
          aria-hidden="true"
        />
      )}
      <span className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-medium text-(--fx-text-2)">{label}</span>
        <Icon size={13} className={selected ? 'text-(--fx-accent)' : 'text-(--fx-muted)'} aria-hidden="true" />
      </span>
      <span className="mt-1.5 block truncate text-lg font-semibold tracking-tight text-(--fx-text) @2xl:text-xl">{format(value)}</span>
      <span className="mt-1 flex items-center justify-between gap-2">
        <Delta value={kpi.delta} />
        <Sparkline data={spark} width={52} height={18} className={cn('transition-colors', selected ? 'text-(--fx-accent)' : 'text-(--fx-prev)')} />
      </span>
    </button>
  )
}
