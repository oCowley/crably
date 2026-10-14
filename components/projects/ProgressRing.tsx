import { cn } from '@/lib/cn'
import { STATUS_TEXT_CLASSES, type StatusTone } from '@/lib/status-styles'

interface Props {
  /** 0 a 100 */
  value: number
  size?: number
  tone?: StatusTone
  className?: string
}

/** Anel de progresso em SVG; o traço anima com transição CSS no `stroke-dashoffset`. */
export function ProgressRing({ value, size = 44, tone = 'brand', className }: Props) {
  const stroke = 4
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c * (1 - Math.min(100, Math.max(0, value)) / 100)
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center', STATUS_TEXT_CLASSES[tone], className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${value}% concluído`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border-color)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-spring-smooth"
        />
      </svg>
      <span className="absolute font-mono text-[10px] font-bold tabular-nums text-foreground">{value}%</span>
    </span>
  )
}

export default ProgressRing
