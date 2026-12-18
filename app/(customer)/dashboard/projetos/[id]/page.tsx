'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { doc, onSnapshot, Timestamp } from 'firebase/firestore'
import { Clock, CreditCard, Zap } from 'lucide-react'
import { db } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Sticker } from '@/components/ui/Sticker'
import { useCrumbs } from '@/components/shell/ShellHeaderContext'
import { ClosedOrderRow } from '@/components/projects/ClosedOrderRow'
import StageFlow from '@/components/projects/StageFlow'
import { addDays, daysUntil, formatDate } from '@/lib/dates'
import { isCancelled, paymentOf, stageOf } from '@/lib/order-status'
import type { DashboardOrder } from '@/types'

export default function ProjetoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const router = useRouter()
  const [order, setOrder] = useState<DashboardOrder | null>(null)
  const [loading, setLoading] = useState(true)

  useCrumbs([{ label: 'Meus projetos', href: '/dashboard/projetos' }, { label: order?.projectName || order?.productName || 'Projeto' }])

  useEffect(() => {
    if (!id) return
    const unsub = onSnapshot(doc(db, 'orders', id), (snap) => {
      if (!snap.exists()) {
        router.push('/dashboard/projetos')
        return
      }
      const data = snap.data()
      if (data.userId !== user?.uid) {
        router.push('/dashboard/projetos')
        return
      }
      setOrder({
        id: snap.id,
        userId: data.userId,
        assignedDevId: data.assignedDevId ?? null,
        productName: data.productName ?? '',
        productType: data.productType ?? '',
        projectName: data.projectName ?? '',
        briefing: data.briefing ?? '',
        reference: data.reference ?? '',
        prazo: data.prazo ?? '14dias',
        price: data.price ?? 0,
        projectStage: stageOf(data),
        paymentStatus: paymentOf(data),
        cancelled: isCancelled(data),
        checkoutId: data.checkoutId ?? '',
        deliveryUrl: data.deliveryUrl ?? null,
        deployUrl: data.deployUrl ?? null,
        meetLink: data.meetLink ?? null,
        meetDate: data.meetDate ?? null,
        revisionPaid: data.revisionPaid ?? false,
        devProgress: data.devProgress ?? 0,
        createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
        developmentStartedAt: data.developmentStartedAt instanceof Timestamp ? data.developmentStartedAt.toDate() : null,
        /* Leituras adicionais (as etapas já consumiam estes campos sem recebê-los). */
        briefingNotes: data.briefingNotes ?? undefined,
        references: Array.isArray(data.references) ? (data.references as string[]) : undefined,
        meetSlotId: data.meetSlotId ?? undefined,
        domainName: data.domainName ?? undefined,
      })
      setLoading(false)
    }, () => router.push('/dashboard/projetos')) // sem permissão (pedido de outra conta)
    return unsub
  }, [id, user, router])

  if (loading || !order) {
    return (
      <div className="space-y-8" aria-busy="true">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-6 w-48" />
        </div>
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} variant="row" className="h-16 rounded-2xl" />
        ))}
      </div>
    )
  }

  if (order.cancelled || order.paymentStatus !== 'paid') {
    const closed = order.cancelled || order.paymentStatus === 'refunded' || order.paymentStatus === 'disputed'
    return (
      <div className="space-y-8">
        <PageHeader backHref="/dashboard/projetos" backLabel="Meus projetos" eyebrow={order.productName} title={order.projectName || order.productName} />
        {closed ? (
          <ClosedOrderRow order={order} />
        ) : (
          <EmptyState
            icon={CreditCard}
            tone="sun"
            title={order.paymentStatus === 'failed' ? 'Pagamento não aprovado' : 'Aguardando o pagamento'}
            description={
              order.paymentStatus === 'failed'
                ? 'A operadora não aprovou o cartão e nada foi cobrado. Faça o pedido de novo com outro cartão ou PIX.'
                : 'As etapas do projeto abrem assim que o pagamento for confirmado.'
            }
            action={<Button href="/dashboard/projetos">Voltar para meus projetos</Button>}
          />
        )}
      </div>
    )
  }

  const delivered = order.projectStage === 'entregue'
  const deadline = addDays(order.createdAt, order.prazo === '7dias' ? 7 : 14)
  const { days, urgent, overdue } = daysUntil(deadline)

  return (
    <div className="space-y-8">
      <PageHeader
        backHref="/dashboard/projetos"
        backLabel="Meus projetos"
        eyebrow={order.productName}
        title={order.projectName || order.productName}
        meta={
          <>
            <StatusBadge stage={order.projectStage} revisionPaid={order.revisionPaid} />
            {order.prazo === '7dias' && (
              <Sticker tone="brand" size="sm" icon={Zap}>
                Express
              </Sticker>
            )}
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
                <span className="type-small text-muted">Previsão {formatDate(deadline)}</span>
              ))}
          </>
        }
      />

      <div className="bento-card px-5 pb-4 pt-6">
        <ProjectStageStrip current={order.projectStage} labels="all" className="hidden sm:block" />
        <ProjectStageStrip current={order.projectStage} size="sm" labels="current" className="sm:hidden" />
      </div>

      <StageFlow order={order} />
    </div>
  )
}
