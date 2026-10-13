import { Check, Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface Step {
  label: string
  description?: string
}

interface Props {
  steps: Step[]
  /** Índice da etapa atual (0-based). Igual a steps.length = tudo concluído. */
  current: number
  orientation?: 'horizontal' | 'vertical'
  tone?: 'brand' | 'cobalt'
  /** Tiles viram botões (dev marcando progresso). */
  interactive?: boolean
  onStepClick?: (index: number) => void
  busyIndex?: number | null
  className?: string
}

/** Stepper com tiles sticker: feito = success + check, atual = tone, bloqueado = neutro. */
export function ProgressSteps({
  steps,
  current,
  orientation = 'horizontal',
  tone = 'brand',
  interactive = false,
  onStepClick,
  busyIndex = null,
  className,
}: Props) {
  const horizontal = orientation === 'horizontal'
  return (
    <ol
      className={cn(horizontal ? 'flex items-start' : 'flex flex-col gap-0', className)}
      aria-label="Progresso"
    >
      {steps.map((step, i) => {
        const done = i < current
        const active = i === current
        const busy = busyIndex === i
        const tile = (
          <span
            className={cn(
              'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sticker text-xs font-bold tabular-nums',
              done && 'sticker sticker-success',
              active && cn('sticker', tone === 'brand' ? 'sticker-brand' : 'sticker-cobalt'),
              !done && !active && 'border border-border bg-elevated text-muted'
            )}
          >
            {busy ? <Loader2 size={14} className="animate-spin" /> : done ? <Check size={14} strokeWidth={3} /> : i + 1}
          </span>
        )
        const label = (
          <span className={cn('min-w-0', horizontal ? 'mt-2 text-center' : 'pt-1')}>
            <span className={cn('block text-xs font-semibold leading-tight', active ? 'text-foreground' : done ? 'text-secondary' : 'text-muted')}>
              {step.label}
            </span>
            {step.description && <span className="block type-small text-muted mt-0.5">{step.description}</span>}
          </span>
        )
        const body = interactive ? (
          <button
            type="button"
            onClick={() => onStepClick?.(i)}
            disabled={busy}
            className={cn('press group flex items-center gap-3 text-left rounded-xl', horizontal && 'flex-col gap-0')}
            aria-current={active ? 'step' : undefined}
          >
            {tile}
            {label}
          </button>
        ) : (
          <div className={cn('flex items-center gap-3', horizontal && 'flex-col gap-0')} aria-current={active ? 'step' : undefined}>
            {tile}
            {label}
          </div>
        )
        return (
          <li key={step.label} className={cn('relative flex', horizontal ? 'flex-1 flex-col items-center' : 'gap-0')}>
            {horizontal ? (
              <>
                {i > 0 && (
                  <span
                    className={cn('absolute left-0 right-1/2 top-4 h-0.5 -translate-y-1/2', done || active ? 'bg-success' : 'bg-border')}
                    aria-hidden="true"
                  />
                )}
                {i < steps.length - 1 && (
                  <span
                    className={cn('absolute left-1/2 right-0 top-4 h-0.5 -translate-y-1/2', done ? 'bg-success' : 'bg-border')}
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{body}</span>
              </>
            ) : (
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="relative">{body}</span>
                </div>
              </div>
            )}
            {!horizontal && i < steps.length - 1 && (
              <span className={cn('ml-4 my-1 h-6 w-0.5', done ? 'bg-success' : 'bg-border')} aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default ProgressSteps
