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
  neutral: 'border-l-border-strong',
  success: 'border-l-success',
  danger: 'border-l-danger',
  cobalt: 'border-l-cobalt-fill',
  sun: 'border-l-sun',
}

const ICON: Record<ToastTone, { icon: typeof Info; cls: string } | null> = {
  neutral: null,
  success: { icon: CheckCircle2, cls: 'text-success' },
  danger: { icon: AlertCircle, cls: 'text-danger' },
  cobalt: { icon: Info, cls: 'text-cobalt' },
  sun: { icon: Info, cls: 'text-sun-text' },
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
      className={cn(
        'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl glass-2 border-l-[3px] px-4 py-3 shadow-glass-2',
        ACCENT[item.tone ?? 'neutral']
      )}
    >
      {Icon && <Icon size={18} className={cn('mt-0.5 shrink-0', meta?.cls)} aria-hidden="true" />}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{item.title}</p>
        {item.description && <p className="type-small text-muted mt-0.5">{item.description}</p>}
        {item.action && (
          <button
            type="button"
            onClick={() => {
              item.action?.onClick()
              onDismiss(item.id)
            }}
            className="press mt-2 text-sm font-semibold text-brand-ink hover:underline"
          >
            {item.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        className="press -mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-foreground/5 hover:text-foreground transition-colors"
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
        className="pointer-events-none fixed inset-x-4 top-4 z-(--z-toast) flex flex-col items-center gap-2 sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-auto sm:items-end"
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
