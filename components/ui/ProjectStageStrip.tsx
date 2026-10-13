'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { PROJECT_STAGE_LABELS, type ProjectStage } from '@/types'
import { CUSTOMER_STAGES } from '@/lib/project-stages'
import { cn } from '@/lib/cn'

interface Props {
  current: ProjectStage
  stages?: ProjectStage[]
  size?: 'sm' | 'md'
  labels?: 'all' | 'current' | 'none'
  /** Preenche os conectores só quando entra na viewport (landing). */
  animateOnView?: boolean
  className?: string
}

/**
 * Pipeline das etapas do projeto. CSS-only: feitos = cobalt (nossa entrega),
 * atual = contorno brand, bloqueados = neutro. Reutilizado na landing e no painel.
 */
export function ProjectStageStrip({
  current,
  stages = CUSTOMER_STAGES,
  size = 'md',
  labels = 'all',
  animateOnView = false,
  className,
}: Props) {
  const ref = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(!animateOnView)

  useEffect(() => {
    if (!animateOnView) return
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true)
          obs.disconnect()
        }
      },
      { threshold: 0.4 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [animateOnView])

  const currentIndex = Math.max(0, stages.indexOf(current))
  const node = size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs'

  return (
    <div className={className}>
      <ol ref={ref} className="flex items-center" aria-label="Etapas do projeto">
        {stages.map((stage, i) => {
          const done = i < currentIndex
          const isCurrent = i === currentIndex
          return (
            <li
              key={stage}
              className={cn('flex items-center', i < stages.length - 1 && 'flex-1')}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div className="relative flex flex-col items-center">
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center justify-center rounded-full font-bold tabular-nums transition-colors duration-300',
                    node,
                    done && 'bg-cobalt-fill text-on-cobalt',
                    isCurrent && 'border-2 border-brand bg-brand/10 text-brand-ink',
                    !done && !isCurrent && 'border border-border bg-elevated text-faint'
                  )}
                  title={PROJECT_STAGE_LABELS[stage]}
                >
                  {done ? <Check size={size === 'sm' ? 12 : 14} strokeWidth={3} aria-hidden="true" /> : i + 1}
                </span>
                {labels === 'all' && (
                  <span
                    className={cn(
                      'absolute top-full mt-1.5 w-20 text-center text-[10px] leading-tight',
                      isCurrent ? 'font-semibold text-foreground' : done ? 'text-secondary' : 'text-muted'
                    )}
                  >
                    {PROJECT_STAGE_LABELS[stage]}
                  </span>
                )}
              </div>
              {i < stages.length - 1 && (
                <span className="relative mx-1 h-0.5 flex-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
                  <span
                    className={cn(
                      'absolute inset-0 origin-left bg-cobalt-fill transition-transform duration-500 ease-spring-smooth',
                      active && done ? 'scale-x-100' : 'scale-x-0'
                    )}
                    style={{ transitionDelay: active ? `${i * 90}ms` : '0ms' }}
                  />
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {labels === 'all' && <div className={size === 'sm' ? 'h-7' : 'h-8'} aria-hidden="true" />}
      {labels === 'current' && (
        <p className="mt-2 font-mono text-[11px] text-muted">
          Etapa {currentIndex + 1} de {stages.length}: <span className="text-foreground font-medium">{PROJECT_STAGE_LABELS[current]}</span>
        </p>
      )}
    </div>
  )
}

export default ProjectStageStrip
