'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Interpola um número até `target` (ease-out cúbico). O primeiro render devolve
 * o próprio alvo, então o HTML do servidor bate com o do cliente. Sob
 * reduced motion o valor troca na hora.
 */
export function useTween(target: number, ms = 600) {
  const [value, setValue] = useState(target)
  const from = useRef(target)

  useEffect(() => {
    const start = from.current
    if (start === target) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = reduce ? 1 : Math.min(1, (now - t0) / ms)
      const eased = 1 - (1 - p) * (1 - p) * (1 - p)
      const next = start + (target - start) * eased
      from.current = next
      setValue(next)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])

  return value
}
