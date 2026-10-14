'use client'

import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { fmt, niceScale, type Series } from './data'

const W = 1000
const H = 100

/** Curva monotônica (Fritsch-Carlson): suave sem passar do valor real entre os pontos. */
function monotonePath(xs: number[], ys: number[]) {
  const n = xs.length
  if (n === 0) return ''
  const p = (x: number, y: number) => `${x.toFixed(2)},${y.toFixed(2)}`
  if (n < 3) return `M${xs.map((x, i) => p(x, ys[i])).join('L')}`
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(xs[i + 1] - xs[i])
    slope.push((ys[i + 1] - ys[i]) / dx[i])
  }
  const t: number[] = [slope[0]]
  for (let i = 1; i < n - 1; i++) {
    t.push(slope[i - 1] * slope[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / slope[i - 1] + (dx[i] + 2 * dx[i - 1]) / slope[i]))
  }
  t.push(slope[n - 2])
  let d = `M${p(xs[0], ys[0])}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += `C${p(xs[i] + h, ys[i] + t[i] * h)} ${p(xs[i + 1] - h, ys[i + 1] - t[i + 1] * h)} ${p(xs[i + 1], ys[i + 1])}`
  }
  return d
}

function spread(n: number, max: number) {
  if (n <= max) return Array.from({ length: n }, (_, i) => i)
  const out = new Set<number>()
  for (let k = 0; k < max; k++) out.add(Math.round((k * (n - 1)) / (max - 1)))
  return [...out]
}

/**
 * Rótulos do eixo X: 4 quando o dashboard é estreito, 6 quando é largo (via
 * container query, sem medir no JS). Cada índice diz em qual largura aparece.
 */
function xTicks(n: number) {
  const narrow = new Set(spread(n, 4))
  const wide = new Set(spread(n, 6))
  return [...new Set([...narrow, ...wide])]
    .sort((a, b) => a - b)
    .map((i) => ({ i, className: narrow.has(i) && wide.has(i) ? '' : narrow.has(i) ? '@lg:hidden' : 'hidden @lg:block' }))
}

interface Props {
  series: Series
  label: string
  format: (n: number) => string
  axis: (n: number) => string
  zeroBased: boolean
  showPrev: boolean
  /** Muda quando período ou métrica mudam: remonta as camadas e refaz o traço. */
  animKey: string
}

/**
 * Linha (com área quando a métrica parte do zero) + série anterior em cinza.
 * SVG esticado só para os traços (non-scaling-stroke); rótulos, pontos e
 * tooltip são HTML posicionado em %, então nada distorce em nenhuma largura.
 */
export function TrendChart({ series, label, format, axis, zeroBased, showPrev, animKey }: Props) {
  const plot = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const n = series.current.length
  const idx = hover === null ? null : Math.min(hover, n - 1)

  // A escala sempre inclui a série anterior: ligar/desligar a legenda não mexe no eixo.
  const { min, max, ticks } = niceScale([...series.current, ...series.previous], zeroBased)
  const yPct = (v: number) => (1 - (v - min) / (max - min)) * 100
  const xPct = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100)
  const xs = series.current.map((_, i) => (xPct(i) / 100) * W)
  const line = monotonePath(xs, series.current.map(yPct))
  const prevLine = monotonePath(xs, series.previous.map(yPct))

  const pick = (clientX: number) => {
    const el = plot.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setHover(Math.max(0, Math.min(n - 1, Math.round(((clientX - r.left) / r.width) * (n - 1)))))
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const cur = idx ?? n - 1
    const next = { ArrowRight: Math.min(n - 1, cur + 1), ArrowLeft: Math.max(0, cur - 1), Home: 0, End: n - 1 }[e.key]
    if (e.key === 'Escape') setHover(null)
    if (next === undefined) return
    e.preventDefault()
    setHover(next)
  }

  const cur = idx === null ? 0 : series.current[idx]
  const prev = idx === null ? 0 : series.previous[idx]
  const delta = prev ? ((cur - prev) / prev) * 100 : 0
  const flip = idx !== null && xPct(idx) > 55

  return (
    <div>
      <div className="relative h-[150px] pl-11 pr-1.5 @2xl:h-[172px]">
        {ticks.map((t) => (
          <span key={t} className="absolute left-0 w-9 -translate-y-1/2 text-right text-[10px] tabular-nums text-(--fx-muted)" style={{ top: `${yPct(t)}%` }}>
            {axis(t)}
          </span>
        ))}

        <div
          ref={plot}
          tabIndex={0}
          role="group"
          aria-roledescription="gráfico interativo"
          aria-label={`${label}. Use as setas para percorrer os pontos.`}
          onPointerMove={(e: PointerEvent) => pick(e.clientX)}
          onPointerDown={(e: PointerEvent) => pick(e.clientX)}
          onPointerLeave={(e: PointerEvent) => e.pointerType === 'mouse' && setHover(null)}
          onKeyDown={onKeyDown}
          onBlur={() => setHover(null)}
          className="relative h-full cursor-crosshair touch-pan-y rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-(--fx-accent-line) focus-visible:ring-offset-4 focus-visible:ring-offset-(--fx-card)"
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            {ticks.map((t, i) => (
              <line key={t} x1={0} x2={W} y1={yPct(t)} y2={yPct(t)} stroke={i === 0 ? 'var(--fx-line-strong)' : 'var(--fx-grid)'} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>

          <svg key={`a-${animKey}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="fx-reveal absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="fx-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--fx-accent)" stopOpacity="0.26" />
                <stop offset="100%" stopColor="var(--fx-accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {zeroBased && <path d={`${line}L${W},${H}L0,${H}Z`} fill="url(#fx-area-fill)" />}
            <path
              d={prevLine}
              fill="none"
              stroke="var(--fx-prev)"
              strokeWidth={1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              className="transition-opacity duration-300"
              style={{ opacity: showPrev ? 1 : 0 }}
            />
          </svg>

          <svg key={`l-${animKey}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="fx-reveal fx-glow absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <path d={line} fill="none" stroke="var(--fx-accent)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {idx === null ? (
            <span className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2" style={{ left: '100%', top: `${yPct(series.current[n - 1])}%` }} aria-hidden="true">
              <span className="fx-ping absolute inset-0 rounded-full bg-(--fx-accent)" />
              <span className="relative block h-2.5 w-2.5 rounded-full bg-(--fx-accent) ring-2 ring-(--fx-card)" />
            </span>
          ) : (
            <>
              <span className="pointer-events-none absolute inset-y-0 w-px bg-(--fx-line-strong)" style={{ left: `${xPct(idx)}%` }} aria-hidden="true" />
              {showPrev && (
                <span
                  className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--fx-prev) ring-2 ring-(--fx-card)"
                  style={{ left: `${xPct(idx)}%`, top: `${yPct(prev)}%` }}
                  aria-hidden="true"
                />
              )}
              <span
                className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--fx-accent) ring-2 ring-(--fx-card)"
                style={{ left: `${xPct(idx)}%`, top: `${yPct(cur)}%` }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute top-0 z-(--z-raised) min-w-36 rounded-lg border border-(--fx-line-strong) bg-(--fx-card-hi) px-3 py-2 text-[11px] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.9)]"
                style={{ left: `${xPct(idx)}%`, transform: flip ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)' }}
                aria-hidden="true"
              >
                <p className="text-(--fx-muted)">{series.tips[idx]}</p>
                <p className="mt-1.5 flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-(--fx-text-2)">
                    <span className="h-0.5 w-2.5 rounded-full bg-(--fx-accent)" />
                    Atual
                  </span>
                  <span className="font-semibold tabular-nums text-(--fx-text)">{format(cur)}</span>
                </p>
                {showPrev && (
                  <>
                    <p className="mt-1 flex items-center justify-between gap-4">
                      <span className="flex items-center gap-1.5 text-(--fx-text-2)">
                        <span className="h-0.5 w-2.5 rounded-full bg-(--fx-prev)" />
                        Anterior
                      </span>
                      <span className="font-semibold tabular-nums text-(--fx-text)">{format(prev)}</span>
                    </p>
                    <p className={cn('mt-1.5 flex items-center gap-0.5 border-t border-(--fx-line) pt-1.5 font-semibold tabular-nums', delta >= 0 ? 'text-(--fx-up)' : 'text-(--fx-down)')}>
                      {delta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {fmt.delta(delta)}
                    </p>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="relative ml-11 mr-1.5 mt-1 h-5" aria-hidden="true">
        {xTicks(n).map(({ i, className }) => (
          <span
            key={i}
            className={cn('absolute top-0.5 whitespace-nowrap text-[10px] tabular-nums text-(--fx-muted)', className)}
            style={{ left: `${xPct(i)}%`, transform: i === 0 ? 'none' : i === n - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}
          >
            {series.labels[i]}
          </span>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {idx === null ? '' : `${series.tips[idx]}: ${format(cur)}${showPrev ? `, período anterior ${format(prev)}, ${fmt.delta(delta)}` : ''}`}
      </p>
    </div>
  )
}

/** Gêmeo acessível do gráfico: mesmos pontos em tabela, mais recentes primeiro. Mesma altura, sem pulo de layout. */
export function TrendTable({ series, format, showPrev, label }: Pick<Props, 'series' | 'format' | 'showPrev' | 'label'>) {
  const rows = series.labels.map((_, i) => i).reverse()
  return (
    <div className="h-[174px] overflow-auto rounded-lg border border-(--fx-line) @2xl:h-[196px]">
      <table className="w-full border-collapse text-[11px]">
        <caption className="sr-only">{label} por período</caption>
        <thead className="sticky top-0 bg-(--fx-card-hi) text-(--fx-muted)">
          <tr>
            <th scope="col" className="px-3 py-2 text-left font-medium">Período</th>
            <th scope="col" className="px-3 py-2 text-right font-medium">Atual</th>
            {showPrev && (
              <>
                <th scope="col" className="px-3 py-2 text-right font-medium">Anterior</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Variação</th>
              </>
            )}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((i) => {
            const c = series.current[i]
            const p = series.previous[i]
            const d = p ? ((c - p) / p) * 100 : 0
            return (
              <tr key={i} className="border-t border-(--fx-line) hover:bg-(--fx-hover)">
                <th scope="row" className="px-3 py-1.5 text-left font-normal text-(--fx-text-2)">{series.tips[i]}</th>
                <td className="px-3 py-1.5 text-right font-medium">{format(c)}</td>
                {showPrev && (
                  <>
                    <td className="px-3 py-1.5 text-right text-(--fx-text-2)">{format(p)}</td>
                    <td className={cn('px-3 py-1.5 text-right font-medium', d >= 0 ? 'text-(--fx-up)' : 'text-(--fx-down)')}>{fmt.delta(d)}</td>
                  </>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
