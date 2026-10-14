'use client'

import { Calendar, CheckCircle2, Clock, ExternalLink, Link2, Zap } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Sticker } from '@/components/ui/Sticker'
import { addDays, daysUntil, formatDate } from '@/lib/dates'
import { formatBRL } from '@/lib/money'
import { getProgressPercent } from '@/lib/project-stages'
import { stageTone } from '@/lib/status-styles'
import { cn } from '@/lib/cn'
import type { DashboardOrder } from '@/types'
import { ProgressRing } from './ProgressRing'

interface Props {
  order: DashboardOrder
}

/** Card de projeto do cliente: anel de progresso, etapa em badge, strip e metadados. */
export function OrderCard({ order }: Props) {
  const tone = stageTone(order)
  const delivered = order.projectStage === 'entregue'
  const deadline = addDays(order.createdAt, order.prazo === '7dias' ? 7 : 14)
  const { days, urgent, overdue } = daysUntil(deadline)

  return (
    <Card as="article" padding="none" className={cn('p-5', delivered && 'border-success/25')}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-[1_1_16rem] items-start gap-4">
          <ProgressRing value={getProgressPercent(order.projectStage)} tone={tone} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold tracking-h3 text-foreground">{order.productName}</h3>
              <StatusBadge stage={order.projectStage} revisionPaid={order.revisionPaid} size="sm" />
              {order.prazo === '7dias' && (
                <Sticker tone={tone === 'brand' ? 'surface' : 'brand'} size="sm" icon={Zap}>
                  Express
                </Sticker>
              )}
            </div>
            {order.projectName && <p className="mt-1 text-sm font-medium text-secondary">{order.projectName}</p>}
            {order.briefing && <p className="type-body-sm mt-2 line-clamp-2 max-w-2xl text-muted">{order.briefing}</p>}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className={cn('font-display text-xl font-bold tabular-nums', delivered ? 'text-success' : 'text-foreground')}>
            {formatBRL(order.price, { decimals: false })}
          </span>
          <div className="flex gap-2">
            {delivered && order.deliveryUrl && (
              <Button size="sm" href={order.deliveryUrl} external iconRight={ExternalLink}>
                Ver site
              </Button>
            )}
            <Button size="sm" variant="secondary" href={`/dashboard/projetos/${order.id}`}>
              Ver projeto
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <ProjectStageStrip current={order.projectStage} size="sm" labels="all" className="hidden md:block" />
        <ProjectStageStrip current={order.projectStage} size="sm" labels="current" className="md:hidden" />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 type-small text-muted">
        <span className="flex items-center gap-1.5">
          <Calendar size={12} aria-hidden="true" />
          Pedido em {formatDate(order.createdAt)}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={12} aria-hidden="true" />
          {order.prazo === '7dias' ? '7 dias (express)' : '14 dias'}
        </span>
        {!delivered &&
          (overdue ? (
            <Sticker tone="danger" size="sm" icon={Clock}>
              {Math.abs(days)}d em atraso
            </Sticker>
          ) : urgent ? (
            <Sticker tone="sun" size="sm" icon={Clock}>
              {days === 0 ? 'Entrega hoje' : `${days}d restantes`}
            </Sticker>
          ) : (
            <span className="flex items-center gap-1.5">
              <Clock size={12} aria-hidden="true" />
              {days}d restantes
            </span>
          ))}
        <span className="flex items-center gap-1.5">
          <CheckCircle2 size={12} aria-hidden="true" />
          {delivered ? 'Entregue em' : 'Previsão'} {formatDate(deadline)}
        </span>
        {order.reference && (
          <a href={order.reference} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 underline underline-offset-2 transition-colors hover:text-foreground">
            <Link2 size={12} aria-hidden="true" />
            Referência
          </a>
        )}
      </div>
    </Card>
  )
}

export function OrderCardSkeleton() {
  return (
    <div className="bento-card p-5" aria-hidden="true">
      <div className="flex items-start gap-4">
        <div className="skeleton h-11 w-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-5 w-48 rounded-md" />
          <div className="skeleton h-4 w-32 rounded-md" />
          <div className="skeleton h-4 w-2/3 rounded-md" />
        </div>
        <div className="skeleton h-9 w-24 rounded-xl" />
      </div>
      <div className="mt-6 flex items-center gap-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="skeleton h-6 flex-1 rounded-full" />
        ))}
      </div>
    </div>
  )
}

export default OrderCard
