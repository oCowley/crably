'use client'

import { useState } from 'react'
import * as m from 'motion/react-m'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'

interface Props {
  data: { label: string; value: number }[]
  height?: number
  /** Formata o valor no tooltip. */
  format?: (v: number) => string
  className?: string
}

/**
 * Gráfico de barras SVG com alturas em spring (as barras "respiram" ao trocar
 * o período). Tooltip ancorado na barra sob o ponteiro/foco.
 */
export function Bars({ data, height = 160, format = (v) => String(v), className }: Props) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((d) => d.value))
  const gap = 6
  const w = 100
  const barW = (w - gap * (data.length - 1)) / data.length

  return (
    <div className={cn('relative', className)}>
      <svg viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none" className="block w-full" style={{ height }} role="img" aria-label="Gráfico de barras">
        {data.map((d, i) => {
          const h = (d.value / max) * (height - 8)
          return (
            <m.rect
              key={`${i}-${d.label}`}
              x={i * (barW + gap)}
              width={barW}
              rx={1.5}
              initial={{ y: height, height: 0 }}
              animate={{ y: height - h, height: h }}
              transition={{ ...springs.smooth, delay: i * 0.02 }}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              tabIndex={0}
              className={cn('outline-none transition-opacity', active !== null && active !== i ? 'opacity-50' : 'opacity-100')}
              style={{ fill: 'var(--demo-accent)' }}
            />
          )
        })}
      </svg>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-muted">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
      {active !== null && data[active] && (
        <div
          className="pointer-events-none absolute -top-2 -translate-x-1/2 -translate-y-full rounded-md border border-border bg-surface px-2 py-1 font-mono text-[11px] text-foreground shadow-card"
          style={{ left: `${((active + 0.5) * (barW + gap) - gap / 2) }%` }}
          role="tooltip"
        >
          {data[active].label}: {format(data[active].value)}
        </div>
      )}
    </div>
  )
}
