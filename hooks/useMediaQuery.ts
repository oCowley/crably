'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * Media query síncrona no cliente (sem frame inicial errado) e `false` no servidor.
 * Use só em componentes que renderizam depois da hidratação (portais) ou cujo
 * markup não depende do valor na primeira pintura.
 */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    [query]
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}
