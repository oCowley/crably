import { cn } from '@/lib/cn'

type Variant = 'text' | 'card' | 'row' | 'avatar' | 'kpi' | 'block'

const VARIANT: Record<Variant, string> = {
  text: 'h-4 rounded-md',
  card: 'h-40 rounded-2xl',
  row: 'h-12 rounded-xl',
  avatar: 'w-10 h-10 rounded-full shrink-0',
  kpi: 'h-28 rounded-2xl',
  block: 'rounded-xl',
}

interface Props {
  variant?: Variant
  /** Para `text`: número de linhas (a última fica mais curta). */
  lines?: number
  className?: string
}

/** Skeleton que espelha o layout final. Nunca spinner genérico em listas. */
export function Skeleton({ variant = 'block', lines = 1, className }: Props) {
  if (variant === 'text' && lines > 1) {
    return (
      <div className={cn('space-y-2', className)} aria-hidden="true">
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={cn('skeleton', VARIANT.text, i === lines - 1 ? 'w-2/3' : 'w-full')} />
        ))}
      </div>
    )
  }
  return <div className={cn('skeleton', VARIANT[variant], className)} aria-hidden="true" />
}

export function SkeletonTable({ rows = 5, cols = 4, className }: { rows?: number; cols?: number; className?: string }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="skeleton h-9 rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  )
}

export default Skeleton
