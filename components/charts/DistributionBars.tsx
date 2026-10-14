import { cn } from '@/lib/cn'

export interface DistributionRow {
  key: string
  label: string
  value: number
}

interface Props {
  rows: DistributionRow[]
  /** Base do percentual; por padrão a soma das linhas. */
  total?: number
  className?: string
}

/** Barras horizontais de uma série só (brand), com percentual por linha. */
export function DistributionBars({ rows, total, className }: Props) {
  const base = total ?? rows.reduce((s, r) => s + r.value, 0) ?? 0
  const safe = base || 1
  return (
    <ul className={cn('space-y-3.5', className)}>
      {rows.map((r) => {
        const pct = Math.round((r.value / safe) * 100)
        return (
          <li key={r.key}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="truncate text-secondary">{r.label}</span>
              <span className="shrink-0 font-mono font-semibold tabular-nums text-foreground">
                {r.value} <span className="font-normal text-muted">({pct}%)</span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-elevated" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={r.label}>
              <div className="h-full rounded-full bg-brand transition-[width] motion-smooth" style={{ width: `${pct}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default DistributionBars
