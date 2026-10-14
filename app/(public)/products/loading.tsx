import { Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 sm:pb-32 sm:pt-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl space-y-4">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-12 w-72" />
          <Skeleton variant="text" lines={2} />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="card" className="h-[420px]" />
          ))}
        </div>
      </div>
    </div>
  )
}
