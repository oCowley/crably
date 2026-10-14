'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import type { DemoKey, DemoProps } from './types'

export function DemoSkeleton() {
  return (
    <div className="space-y-4 p-6" aria-busy="true" aria-label="Carregando demo">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <Skeleton variant="card" className="h-44" />
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
      </div>
    </div>
  )
}

/* Um import dinâmico estático por chave: um chunk por demo, nunca no JS inicial. */
const LOADERS: Record<DemoKey, ComponentType<DemoProps>> = {
  ecommerce: dynamic(() => import('./ecommerce/Demo'), { ssr: false, loading: DemoSkeleton }),
  saas: dynamic(() => import('./saas/Demo'), { ssr: false, loading: DemoSkeleton }),
  landing: dynamic(() => import('./landing/Demo'), { ssr: false, loading: DemoSkeleton }),
  blog: dynamic(() => import('./blog/Demo'), { ssr: false, loading: DemoSkeleton }),
  institucional: dynamic(() => import('./institucional/Demo'), { ssr: false, loading: DemoSkeleton }),
  vendas: dynamic(() => import('./vendas/Demo'), { ssr: false, loading: DemoSkeleton }),
}

export function DemoLoader({ demo, device }: { demo: DemoKey } & DemoProps) {
  const Comp = LOADERS[demo]
  return <Comp device={device} />
}

export default DemoLoader
