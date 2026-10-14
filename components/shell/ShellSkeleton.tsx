import { Skeleton } from '@/components/ui/Skeleton'

/** Esqueleto estático do shell (sem hooks nem storage): AuthGuard e loading.tsx. */
export function ShellSkeleton() {
  return (
    <div className="min-h-screen bg-background" aria-busy="true" aria-label="Carregando área">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r-2 border-ink bg-background lg:flex">
        <div className="flex h-16 items-center gap-3 border-b-2 border-ink px-4">
          <Skeleton className="h-9 w-9" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="space-y-2 p-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      </aside>
      <div className="lg:pl-64">
        <div className="flex h-14 items-center border-b-2 border-ink px-4 lg:px-8">
          <Skeleton className="h-3 w-24" />
        </div>
        <PageSkeleton />
      </div>
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-8 p-5 lg:p-8" aria-hidden="true">
      <div className="space-y-3 border-b-2 border-ink pb-6">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="kpi" />
        ))}
      </div>
      <Skeleton variant="card" className="h-56" />
      <Skeleton variant="card" className="h-40" />
    </div>
  )
}

export default ShellSkeleton
