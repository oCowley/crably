'use client'

import { useId, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, useReducedMotion, type PanInfo } from 'motion/react'
import * as m from 'motion/react-m'
import { X } from 'lucide-react'
import { MotionIsland } from '@/components/motion/MotionIsland'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useMounted } from '@/hooks/useMounted'
import { fadeOnly, projectDismiss, springs } from '@/lib/motion'
import { cn } from '@/lib/cn'

export type SheetSide = 'bottom' | 'right' | 'left' | 'responsive'
export type SheetSize = 'sm' | 'md' | 'lg' | 'xl'

const SIDE_WIDTH: Record<SheetSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-2xl',
}

export interface SheetProps {
  open: boolean
  onClose: () => void
  /** responsive = bottom abaixo de md, right em md+. */
  side?: SheetSide
  size?: SheetSize
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  dragToDismiss?: boolean
  dismissible?: boolean
  initialFocusRef?: RefObject<HTMLElement | null>
  flush?: boolean
  panelClassName?: string
  children: ReactNode
}

/**
 * Sheet v3: bottom sheet (mobile) ou painel lateral (desktop), glass-2, com
 * drag-to-dismiss que projeta o momentum (offset + velocidade). Entra e sai
 * pelo mesmo caminho; a volta após um drag sem dismiss usa springs.bouncy.
 */
export function Sheet(props: SheetProps) {
  const mounted = useMounted()
  if (!mounted) return null
  return createPortal(
    <MotionIsland>
      <AnimatePresence>{props.open && <SheetInner {...props} />}</AnimatePresence>
    </MotionIsland>,
    document.body
  )
}

function SheetInner({
  onClose,
  side = 'responsive',
  size = 'md',
  title,
  description,
  footer,
  dragToDismiss = true,
  dismissible = true,
  initialFocusRef,
  flush = false,
  panelClassName,
  children,
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const id = useId()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const resolved: Exclude<SheetSide, 'responsive'> = side === 'responsive' ? (isDesktop ? 'right' : 'bottom') : side

  useDialogBehavior({ open: true, onClose, containerRef: panelRef, initialFocusRef, dismissible })

  const axis = resolved === 'bottom' ? 'y' : 'x'
  const sign = resolved === 'left' ? -1 : 1
  const offscreen = resolved === 'bottom' ? { x: 0, y: '100%' } : { x: `${sign * 100}%`, y: 0 }
  const onscreen = { x: 0, y: 0 }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const panel = panelRef.current
    if (!panel) return
    const offset = axis === 'y' ? info.offset.y : info.offset.x * sign
    const velocity = axis === 'y' ? info.velocity.y : info.velocity.x * sign
    const extent = axis === 'y' ? panel.offsetHeight : panel.offsetWidth
    if (projectDismiss(offset, velocity) > extent * 0.4) onClose()
  }

  const dragProps =
    dragToDismiss && dismissible && !reduce
      ? {
          drag: axis as 'x' | 'y',
          dragConstraints: { top: 0, bottom: 0, left: 0, right: 0 },
          dragElastic:
            resolved === 'bottom'
              ? { top: 0, bottom: 0.6 }
              : resolved === 'right'
                ? { left: 0, right: 0.6 }
                : { left: 0.6, right: 0 },
          dragTransition: { bounceStiffness: 500, bounceDamping: 40 },
          onDragEnd,
        }
      : {}

  return (
    <div
      className={cn(
        'fixed inset-0 z-(--z-modal) flex',
        resolved === 'bottom' && 'items-end justify-center',
        resolved === 'right' && 'items-stretch justify-end',
        resolved === 'left' && 'items-stretch justify-start'
      )}
    >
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
        initial={reduce ? { opacity: 0 } : offscreen}
        animate={reduce ? { opacity: 1, transition: { duration: 0.2 } } : { ...onscreen, transition: springs.smooth }}
        exit={reduce ? { opacity: 0, transition: { duration: 0.15 } } : { ...offscreen, transition: springs.exit }}
        {...dragProps}
        className={cn(
          'relative flex flex-col glass-2 outline-none',
          resolved === 'bottom' && 'w-full max-h-[92dvh] rounded-t-3xl border-b-0',
          resolved !== 'bottom' && cn('h-full w-full', SIDE_WIDTH[size]),
          resolved === 'right' && 'rounded-l-3xl border-r-0',
          resolved === 'left' && 'rounded-r-3xl border-l-0',
          panelClassName
        )}
      >
        {resolved === 'bottom' && dragToDismiss && (
          <div className="flex justify-center pt-3" aria-hidden="true">
            <span className="h-1 w-9 rounded-full bg-border-strong" />
          </div>
        )}
        {(title || dismissible) && (
          <div className={cn('flex items-start gap-4 px-6 pt-5', description ? 'pb-2' : 'pb-4')}>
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
                className="press -mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-foreground/5 hover:text-foreground transition-colors"
                aria-label="Fechar"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        <div className={cn('min-h-0 flex-1 overflow-y-auto', !flush && 'px-6 pb-6')}>{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4">{footer}</div>}
      </m.div>
    </div>
  )
}

export default Sheet
