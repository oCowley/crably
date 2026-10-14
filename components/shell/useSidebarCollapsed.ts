'use client'

import { useCallback, useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function read(key: string) {
  try {
    return localStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

/**
 * Estado "recolhido" da sidebar persistido no localStorage, lido de forma
 * síncrona no cliente (sem flash expandido→recolhido) e `false` no servidor.
 * O AuthGuard garante que o shell nunca é SSR'd com o valor errado.
 */
export function useSidebarCollapsed(key: string): [boolean, () => void] {
  const subscribe = useCallback((cb: () => void) => {
    listeners.add(cb)
    return () => {
      listeners.delete(cb)
    }
  }, [])
  const collapsed = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => false
  )
  const toggle = useCallback(() => {
    try {
      localStorage.setItem(key, String(!read(key)))
    } catch {
      /* storage indisponível */
    }
    emit()
  }, [key])
  return [collapsed, toggle]
}
