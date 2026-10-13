'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/** false no servidor e na hidratação, true depois. Para portais e leituras de window. */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
