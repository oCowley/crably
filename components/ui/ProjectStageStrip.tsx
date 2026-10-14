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
 * Pipeline das etapas. CSS-only: feitos = tinta (bloco cheio + check), atual =
 * laranja, bloqueados = contorno. Nós quadrados, conectores de 2px.
 * `labels="all"` só mostra os 8 rótulos quando a strip tem >= 42rem (container
 * query); mais estreita, cai para "Etapa X de N" para os rótulos não se cruzarem.
 * Os rótulos das pontas alinham à borda para não vazarem da strip.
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
  const currentLine = (
    <>
      Etapa {currentIndex + 1} de {stages.length}: <span className="font-bold text-foreground">{PROJECT_STAGE_LABELS[current]}</span>
    </>
  )

  return (
    <div className={cn(labels === 'all' && '@container', className)}>
      <ol ref={ref} className="flex items-center" aria-label="Etapas do projeto">
        {stages.map((stage, i) => {
          const done = i < currentIndex
          const isCurrent = i === currentIndex
          return (
            <li key={stage} className={cn('flex items-center', i < stages.length - 1 && 'flex-1')} aria-current={isCurrent ? 'step' : undefined}>
              <div className="relative flex flex-col items-center">
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center justify-center rounded-sticker border-2 border-ink font-mono font-bold tabular-nums transition-colors duration-300',
                    node,
                    done && 'bg-ink text-background',
                    isCurrent && 'bg-brand text-on-brand shadow-sticker-sm',
                    !done && !isCurrent && 'bg-surface text-muted'
                  )}
                  title={PROJECT_STAGE_LABELS[stage]}
                >
                  {done ? <Check size={size === 'sm' ? 12 : 14} strokeWidth={3} aria-hidden="true" /> : i + 1}
                </span>
                {labels === 'all' && (
                  <span
                    className={cn(
                      'absolute top-full mt-2 hidden w-20 text-[10px] leading-tight @2xl:block',
                      i === 0 ? 'left-0 text-left' : i === stages.length - 1 ? 'right-0 text-right' : 'left-1/2 -translate-x-1/2 text-center',
                      isCurrent ? 'font-bold text-foreground' : done ? 'text-secondary' : 'text-muted'
                    )}
                  >
                    {PROJECT_STAGE_LABELS[stage]}
                  </span>
                )}
              </div>
              {i < stages.length - 1 && (
                <span className="relative mx-1 h-0.5 flex-1 overflow-hidden bg-border-subtle" aria-hidden="true">
                  <span
                    className={cn('absolute inset-0 origin-left bg-ink transition-transform duration-500 ease-spring-smooth', active && done ? 'scale-x-100' : 'scale-x-0')}
                    style={{ transitionDelay: active ? `${i * 90}ms` : '0ms' }}
                  />
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {labels === 'all' && (
        <>
          <div className={cn('hidden @2xl:block', size === 'sm' ? 'h-7' : 'h-8')} aria-hidden="true" />
          <p className="mt-2 font-mono text-[11px] uppercase tracking-label text-muted @2xl:hidden">{currentLine}</p>
        </>
      )}
      {labels === 'current' && (
        <p className="mt-2 font-mono text-[11px] uppercase tracking-label text-muted">{currentLine}</p>
      )}
    </div>
  )
}

export default ProjectStageStrip
