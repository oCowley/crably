'use client'

import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { Code2, Lock, Monitor, RotateCcw, Smartphone } from 'lucide-react'
import { MotionIsland } from '@/components/motion/MotionIsland'
import { Badge } from '@/components/ui/Badge'
import { Tabs } from '@/components/ui/Tabs'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import { CodePanel } from './CodePanel'
import { DemoLoader } from './DemoLoader'
import { DEMOS } from './registry'
import type { DemoDevice, DemoKey, DemoSnippet } from './types'

export interface DemoFrameProps {
  demo: DemoKey
  /** inline = página do produto; modal = DemoModal; compact = painel do cliente. */
  variant?: 'inline' | 'modal' | 'compact'
  defaultDevice?: DemoDevice
  showCode?: boolean
  className?: string
}

/**
 * Janela que hospeda um demo interativo: barra glass com endereço de exemplo,
 * alternância desktop/mobile (só muda a largura do container), "Ver código"
 * (snippet real realçado em build) e reset. O demo roda dentro de MotionIsland.
 */
export function DemoFrame({ demo, variant = 'inline', defaultDevice = 'desktop', showCode = true, className }: DemoFrameProps) {
  const meta = DEMOS[demo]
  const [device, setDevice] = useState<DemoDevice>(defaultDevice)
  const [codeOpen, setCodeOpen] = useState(false)
  const [snippet, setSnippet] = useState<DemoSnippet | null>(null)
  const [resetKey, setResetKey] = useState(0)

  useEffect(() => {
    if (!codeOpen || snippet) return
    let alive = true
    meta.snippet().then((mod) => {
      if (alive) setSnippet(mod.default)
    })
    return () => {
      alive = false
    }
  }, [codeOpen, snippet, meta])

  const reset = useCallback(() => setResetKey((k) => k + 1), [])

  const compact = variant === 'compact'
  const frameHeight = compact ? 'h-[440px]' : variant === 'modal' ? 'h-[min(70dvh,640px)]' : 'h-[560px]'

  return (
    <MotionIsland>
      <div
        className={cn('hud-frame flex min-w-0 flex-col', className)}
        style={{ '--demo-accent': meta.accent } as CSSProperties}
        data-demo={demo}
      >
        <div className="hud-bar">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 border-2 border-ink bg-brand" />
            <span className="h-2.5 w-2.5 border-2 border-ink" />
            <span className="h-2.5 w-2.5 border-2 border-ink" />
          </span>
          <span className="hidden h-6 min-w-0 items-center gap-1.5 border-2 border-ink bg-surface px-2.5 font-mono text-[11px] text-muted sm:flex">
            <Lock size={10} aria-hidden="true" />
            <span className="truncate">{meta.url}</span>
            <Badge tone="neutral" size="sm" mono className="ml-1">
              exemplo
            </Badge>
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            {!compact && (
              <Tabs
                value={device}
                onChange={setDevice}
                variant="pill"
                size="sm"
                aria-label="Tamanho da tela"
                items={[
                  { value: 'desktop', label: 'Desktop', icon: Monitor },
                  { value: 'mobile', label: 'Mobile', icon: Smartphone },
                ]}
                className="hidden md:flex"
              />
            )}
            {showCode && (
              <button
                type="button"
                onClick={() => setCodeOpen((v) => !v)}
                aria-pressed={codeOpen}
                className={cn(
                  'press inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border-2 border-ink px-3 text-xs font-bold transition-colors',
                  codeOpen ? 'bg-brand text-on-brand shadow-sticker-sm' : 'bg-surface text-secondary hover:text-foreground'
                )}
              >
                <Code2 size={14} aria-hidden="true" />
                Ver código
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="press inline-flex h-8 w-8 items-center justify-center border-2 border-ink bg-surface text-muted transition-colors hover:text-foreground"
              aria-label="Reiniciar demo"
              title="Reiniciar demo"
            >
              <RotateCcw size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className={cn('relative flex min-h-0 bg-background', frameHeight)}>
          <div className={cn('relative min-h-0 min-w-0 flex-1 overflow-auto', codeOpen && 'hidden md:block')}>
            <div className={cn('mx-auto h-full transition-[max-width] motion-smooth', device === 'mobile' ? 'max-w-[390px] border-x-2 border-ink bg-surface' : 'max-w-none')}>
              <div className="demo-root @container h-full" key={resetKey}>
                <DemoLoader demo={demo} device={device} />
              </div>
            </div>
          </div>
          <AnimatePresence initial={false}>
            {codeOpen && (
              <m.aside
                key="code"
                initial={{ x: 40, opacity: 0 }}
                animate={{ x: 0, opacity: 1, transition: springs.smooth }}
                exit={{ x: 40, opacity: 0, transition: springs.exit }}
                className="min-h-0 w-full border-l-2 border-ink md:w-[45%] md:shrink-0"
                aria-label="Código do demo"
              >
                <CodePanel snippet={snippet} />
              </m.aside>
            )}
          </AnimatePresence>
        </div>

        <p className="border-t-2 border-ink bg-elevated px-4 py-2 type-small text-muted">
          Dados de exemplo. Este demo é um recorte real do código que entregamos.
        </p>
      </div>
    </MotionIsland>
  )
}

export default DemoFrame
