'use client'

import dynamic from 'next/dynamic'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

export type ToastTone = 'neutral' | 'success' | 'danger' | 'cobalt' | 'sun'

export interface ToastOptions {
  title: string
  description?: string
  tone?: ToastTone
  /** ms; 0 = não fecha sozinho. */
  duration?: number
  action?: { label: string; onClick: () => void }
}

export interface ToastItem extends ToastOptions {
  id: number
}

interface ToastContextValue {
  toast: (options: ToastOptions) => number
  dismiss: (id: number) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const MAX_VISIBLE = 3

/* O viewport (motion) só é baixado quando o primeiro toast aparece. */
const ToastViewport = dynamic(() => import('./ToastViewport'), { ssr: false })

/**
 * Provider leve (sem motion). Monte por grupo de rotas, não no root layout.
 * `useToast().toast({ title, tone })` em qualquer componente client.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [everShown, setEverShown] = useState(false)
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback((options: ToastOptions) => {
    const id = nextId.current++
    setEverShown(true)
    const item: ToastItem = { id, duration: 4000, tone: 'neutral', ...options }
    setToasts((list) => [...list, item].slice(-MAX_VISIBLE))
    return id
  }, [])

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {everShown && <ToastViewport toasts={toasts} onDismiss={dismiss} />}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast precisa de um <ToastProvider> acima na árvore')
  }
  return ctx
}
