'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export interface Crumb {
  label: string
  href?: string
}

interface Value {
  crumbs: Crumb[]
  setCrumbs: (crumbs: Crumb[]) => void
}

const Ctx = createContext<Value>({ crumbs: [], setCrumbs: () => {} })

export function ShellHeaderProvider({ children }: { children: ReactNode }) {
  const [crumbs, setCrumbs] = useState<Crumb[]>([])
  const value = useMemo(() => ({ crumbs, setCrumbs }), [crumbs])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useShellHeader() {
  return useContext(Ctx)
}

/** Páginas de detalhe informam o breadcrumb do header do shell. */
export function useCrumbs(crumbs: Crumb[]) {
  const { setCrumbs } = useContext(Ctx)
  const key = JSON.stringify(crumbs)
  useEffect(() => {
    setCrumbs(JSON.parse(key) as Crumb[])
    return () => setCrumbs([])
  }, [key, setCrumbs])
}
