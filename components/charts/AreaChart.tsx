import { useId } from 'react'
import { cn } from '@/lib/cn'

export interface AreaPoint {
  label: string
  value: number
}

interface Props {
  data: AreaPoint[]
  /** Título acessível (vai para <title> e para a tabela oculta). */
  title: string
  height?: number
  /** Formata o valor no rótulo do ponto e na tabela. */
  format?: (v: number) => string
  className?: string
}

/**
 * Área suavizada com uma série (brand). Todas as cores vêm dos tokens, então
 * o gráfico acompanha o tema. Uma tabela visualmente oculta expõe os dados.
 */
export function AreaChart({ data, title, height = 112, format = (v) => String(v), className }: Props) {
  const id = useId()
  if (data.length < 2) return null

  const W = 320
  const H = height
  const PAD = 14
  const max = Math.max(...data.map((d) => d.value), 1)
  const pts = data.map((d, i) => ({
    ...d,
    x: PAD + (i / (data.length - 1)) * (W - PAD * 2),
    y: H - (d.value / max) * (H - 18) - 4,
  }))

  let line = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length; i++) {
    const cx = (pts[i].x + pts[i - 1].x) / 2
    line += ` C ${cx} ${pts[i - 1].y}, ${cx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`
  }
  const area = `${line} L ${pts[pts.length - 1].x} ${H} L ${pts[0].x} ${H} Z`

  return (
    <figure className={cn('m-0', className)}>
      <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full overflow-visible" role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>{title}</title>
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style={{ stopColor: 'var(--color-brand)', stopOpacity: 0.28 }} />
            <stop offset="100%" style={{ stopColor: 'var(--color-brand)', stopOpacity: 0 }} />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75, 1].map((t) => {
          const y = H - t * (H - 18) - 4
          return <line key={t} x1={0} x2={W} y1={y} y2={y} className="stroke-border" strokeWidth={1} strokeDasharray="2 4" />
        })}

        <path d={area} fill={`url(#${id}-g)`} />
        <path d={line} fill="none" className="stroke-brand" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

        {pts.map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r={3.5} className="fill-surface stroke-brand" strokeWidth={2} />
            <text x={p.x} y={H + 16} textAnchor="middle" className="fill-muted font-mono" fontSize={10}>
              {p.label}
            </text>
            {p.value > 0 && (
              <text x={p.x} y={p.y - 9} textAnchor="middle" className="fill-brand-ink font-mono" fontSize={10} fontWeight={700}>
                {format(p.value)}
              </text>
            )}
          </g>
        ))}
      </svg>

      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Período</th>
            <th scope="col">Valor</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <td>{d.label}</td>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

export default AreaChart
