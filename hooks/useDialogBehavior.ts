'use client'

import { useEffect, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

interface Options {
  open: boolean
  onClose: () => void
  containerRef: RefObject<HTMLElement | null>
  initialFocusRef?: RefObject<HTMLElement | null>
  dismissible?: boolean
}

/**
 * Comportamento compartilhado de Modal e Sheet: focus trap + restore, Escape,
 * scroll lock com compensação de scrollbar. Só o diálogo mais recente no DOM
 * reage ao Escape (suporta empilhamento).
 */
export function useDialogBehavior({ open, onClose, containerRef, initialFocusRef, dismissible = true }: Options) {
  useEffect(() => {
    if (!open) return
    const container = containerRef.current
    if (!container) return

    const previouslyFocused = document.activeElement as HTMLElement | null
    const body = document.body
    const prevOverflow = body.style.overflow
    const prevPadding = body.style.paddingRight
    const gutter = window.innerWidth - document.documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (gutter > 0) body.style.paddingRight = `${gutter}px`

    const focusables = () => Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE))
    const focusInside = () => {
      const target = initialFocusRef?.current ?? focusables()[0] ?? container
      target.focus({ preventScroll: true })
      return container.contains(document.activeElement)
    }
    // Segunda tentativa: painéis que entram via transição de visibility ainda
    // estão "hidden" no primeiro frame e recusam foco.
    let retry: ReturnType<typeof setTimeout> | undefined
    const raf = requestAnimationFrame(() => {
      if (!focusInside()) retry = setTimeout(focusInside, 80)
    })

    const isTopmost = () => {
      const dialogs = document.querySelectorAll('[role="dialog"]')
      return dialogs[dialogs.length - 1] === container
    }

    const onKey = (e: KeyboardEvent) => {
      if (!isTopmost()) return
      if (e.key === 'Escape') {
        if (!dismissible) return
        e.stopPropagation()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) {
        e.preventDefault()
        container.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (e.shiftKey && (active === first || !container.contains(active))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(raf)
      if (retry) clearTimeout(retry)
      document.removeEventListener('keydown', onKey)
      body.style.overflow = prevOverflow
      body.style.paddingRight = prevPadding
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [open, onClose, containerRef, initialFocusRef, dismissible])
}
