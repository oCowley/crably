'use client'

import { useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { X } from 'lucide-react'
import { MotionIsland } from '@/components/motion/MotionIsland'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { useMounted } from '@/hooks/useMounted'
import { fadeOnly, materialize } from '@/lib/motion'
import { cn } from '@/lib/cn'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

const SIZES: Record<ModalSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-[min(96vw,1200px)]',
}

export interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  size?: ModalSize
  /** false = só fecha por ação explícita (ex.: PIX pago). */
  dismissible?: boolean
  /** Elemento que abriu o modal: a animação parte dele (transform-origin). */
  originRef?: RefObject<HTMLElement | null>
  initialFocusRef?: RefObject<HTMLElement | null>
  footer?: ReactNode
  /** Sem padding interno no corpo (galerias, iframes). */
  flush?: boolean
  panelClassName?: string
  children: ReactNode
}

/**
 * Modal v3: portal, scrim, painel glass-2 que "materializa" (opacidade + escala +
 * blur) e sai pelo mesmo caminho, focus trap, Escape, scroll lock. Carregue via
 * next/dynamic({ ssr:false }) em páginas estáticas para não puxar o motion.
 */
export function Modal(props: ModalProps) {
  const mounted = useMounted()
  if (!mounted) return null
  return createPortal(
    <MotionIsland>
      <AnimatePresence>{props.open && <ModalInner {...props} />}</AnimatePresence>
    </MotionIsland>,
    document.body
  )
}

function ModalInner({
  onClose,
  title,
  description,
  size = 'md',
  dismissible = true,
  originRef,
  initialFocusRef,
  footer,
  flush = false,
  panelClassName,
  children,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const id = useId()
  const [origin, setOrigin] = useState<string | undefined>(undefined)

  useDialogBehavior({ open: true, onClose, containerRef: panelRef, initialFocusRef, dismissible })

  useLayoutEffect(() => {
    const trigger = originRef?.current
    const panel = panelRef.current
    if (!trigger || !panel) return
    const t = trigger.getBoundingClientRect()
    const p = panel.getBoundingClientRect()
    setOrigin(`${t.left + t.width / 2 - p.left}px ${t.top + t.height / 2 - p.top}px`)
  }, [originRef])

  const variants = reduce ? fadeOnly : materialize

  return (
    <div className="fixed inset-0 z-(--z-modal) flex items-end justify-center p-0 sm:items-center sm:p-4">
      <m.div
        className="absolute inset-0 bg-overlay backdrop-blur-sm"
        variants={fadeOnly}
        initial="initial"
        animate="animate"
        exit="exit"
        onClick={dismissible ? onClose : undefined}
        aria-hidden="true"
      />
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? `${id}-title` : undefined}
        aria-describedby={description ? `${id}-desc` : undefined}
        tabIndex={-1}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        style={{ transformOrigin: origin }}
        className={cn(
          'relative flex w-full max-h-[92dvh] flex-col glass-2 rounded-t-3xl sm:rounded-2xl outline-none',
          SIZES[size],
          panelClassName
        )}
      >
        {(title || dismissible) && (
          <div className={cn('flex items-start gap-4 px-6 pt-6', description ? 'pb-2' : 'pb-4')}>
            <div className="min-w-0 flex-1">
              {title && (
                <h2 id={`${id}-title`} className="type-h3 text-foreground">
                  {title}
                </h2>
              )}
              {description && (
                <p id={`${id}-desc`} className="type-body-sm text-muted mt-1">
                  {description}
                </p>
              )}
            </div>
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                className="press -mr-2 -mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-foreground/5 hover:text-foreground transition-colors"
                aria-label="Fechar"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        <div className={cn('min-h-0 flex-1 overflow-y-auto', !flush && 'px-6 pb-6', !title && !dismissible && !flush && 'pt-6')}>
          {children}
        </div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4">{footer}</div>}
      </m.div>
    </div>
  )
}

export default Modal
