'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { MotionIsland } from '@/components/motion/MotionIsland'
import { springs } from '@/lib/motion'
import { cn } from '@/lib/cn'
import type { ToastItem, ToastTone } from './Toast'

const ACCENT: Record<ToastTone, string> = {
  neutral: 'border-l-ink',
  success: 'border-l-success',
  danger: 'border-l-danger',
  cobalt: 'border-l-cobalt-fill',
  sun: 'border-l-brand',
}

const ICON: Record<ToastTone, { icon: typeof Info; cls: string } | null> = {
  neutral: null,
  success: { icon: CheckCircle2, cls: 'text-success' },
  danger: { icon: AlertCircle, cls: 'text-danger' },
  cobalt: { icon: Info, cls: 'text-cobalt' },
  sun: { icon: Info, cls: 'text-brand' },
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const remaining = useRef(item.duration ?? 4000)
  const startedAt = useRef<number>(0)

  useEffect(() => {
    if (!item.duration || paused) return
    startedAt.current = Date.now()
    const t = setTimeout(() => onDismiss(item.id), remaining.current)
    return () => {
      clearTimeout(t)
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current))
    }
  }, [item.duration, item.id, onDismiss, paused])

  const meta = ICON[item.tone ?? 'neutral']
  const Icon = meta?.icon

  return (
    <m.div
      role={item.tone === 'danger' ? 'alert' : 'status'}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, transition: springs.smooth }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96, transition: springs.exit }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn('panel pointer-events-auto flex w-full max-w-sm items-start gap-3 border-l-[6px] px-4 py-3 shadow-card', ACCENT[item.tone ?? 'neutral'])}
    >
      {Icon && <Icon size={18} strokeWidth={2.5} className={cn('mt-0.5 shrink-0', meta?.cls)} aria-hidden="true" />}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-foreground">{item.title}</p>
        {item.description && <p className="type-small mt-0.5 text-muted">{item.description}</p>}
        {item.action && (
          <button
            type="button"
            onClick={() => {
              item.action?.onClick()
              onDismiss(item.id)
            }}
            className="press mt-2 text-sm font-bold text-brand-ink underline underline-offset-2"
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        className="press -mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center text-muted transition-colors hover:bg-ink/10 hover:text-foreground"
        aria-label="Fechar notificação"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </m.div>
  )
}

export default function ToastViewport({ toasts, onDismiss }: { toasts: ToastItem[]; onDismiss: (id: number) => void }) {
  return (
    <MotionIsland>
      <div
        className="pointer-events-none fixed inset-x-4 top-4 z-(--z-toast) flex flex-col items-center gap-3 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-auto sm:items-end"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((item) => (
            <ToastCard key={item.id} item={item} onDismiss={onDismiss} />
          ))}
        </AnimatePresence>
      </div>
    </MotionIsland>
  )
}
