'use client'

import { Clock } from 'lucide-react'
import { Sticker } from '@/components/ui/Sticker'
import { addBusinessDays } from '@/lib/dates'
import type { DashboardOrder } from '@/types'
import { DevProgress } from '../DevProgress'
import { DeployPreviewCard } from '../DeployPreviewCard'

export default function DesenvolvimentoStage({ order }: { order: DashboardOrder; active: boolean; done: boolean }) {
  const devProgress: number = order.devProgress ?? 0
  const startDate = order.developmentStartedAt ?? order.createdAt
  const totalDays = order.prazo === '7dias' ? 7 : 14
  const deadline = addBusinessDays(startDate, totalDays)
  const daysLeft = Math.ceil((deadline.getTime() - new Date().getTime()) / 86_400_000)

  return (
    <div className="space-y-5">
      <p className="type-body-sm text-secondary">O desenvolvimento do seu projeto está em andamento. Acompanhe as sub-etapas abaixo.</p>

      <DevProgress progress={devProgress} />

      {order.deployUrl && <DeployPreviewCard url={order.deployUrl} />}

      {daysLeft <= 3 ? (
        <Sticker tone="sun" size="sm" icon={Clock}>
          {daysLeft > 0 ? `${daysLeft} dias úteis restantes` : daysLeft === 0 ? 'Entrega prevista para hoje' : `${Math.abs(daysLeft)}d além do prazo`}
        </Sticker>
      ) : (
        <p className="flex items-center gap-1.5 type-small text-muted">
          <Clock size={12} aria-hidden="true" />
          {daysLeft} dias úteis restantes
        </p>
      )}
    </div>
  )
}
