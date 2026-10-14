import { Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 sm:pb-32 sm:pt-32">
      <div className="mx-auto max-w-6xl">
        <Skeleton className="mb-8 h-4 w-40" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <Skeleton className="aspect-video rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton variant="text" lines={3} />
            <Skeleton variant="kpi" className="mt-8" />
          </div>
        </div>
      </div>
    </div>
  )
}
