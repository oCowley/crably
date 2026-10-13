'use client'

import { useEffect } from 'react'

/**
 * Um único listener delegado: para qualquer elemento com `data-spotlight`
 * (classe `card-spotlight`), escreve `--mx/--my` em px relativos ao card.
 * Só em dispositivos com hover; rAF-throttled. Monta uma vez por layout.
 */
export function SpotlightTracker() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    let frame = 0
    let last: { el: HTMLElement; x: number; y: number } | null = null

    const flush = () => {
      frame = 0
      if (!last) return
      last.el.style.setProperty('--mx', `${last.x}px`)
      last.el.style.setProperty('--my', `${last.y}px`)
    }

    const onMove = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-spotlight]')
      if (!target) return
      const rect = target.getBoundingClientRect()
      last = { el: target, x: e.clientX - rect.left, y: e.clientY - rect.top }
      if (!frame) frame = requestAnimationFrame(flush)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      document.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return null
}

export default SpotlightTracker
