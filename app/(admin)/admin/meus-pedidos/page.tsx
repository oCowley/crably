'use client'

import { useCallback, useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { Briefcase } from 'lucide-react'
import { db } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { DevOrderCard } from '@/components/admin/DevOrderCard'
import { toDate } from '@/lib/dates'
import type { DashboardOrder, ProjectStage } from '@/types'

export default function MeusPedidosPage() {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState<DashboardOrder[]>([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = useCallback(async () => {
    if (!user?.uid) {
      setLoading(false)
      return
    }
    try {
      const snap = await getDocs(query(collection(db, 'orders'), where('assignedDevId', '==', user.uid)))
      const rows: DashboardOrder[] = snap.docs.map((d) => {
        const data = d.data()
        return {
          id: d.id,
          userId: data.userId ?? '',
          assignedDevId: data.assignedDevId ?? null,
          productName: data.productName ?? '',
          productType: data.productType ?? '',
          projectName: data.projectName ?? data.productName ?? '',
          briefing: data.briefing ?? '',
          reference: data.reference ?? '',
          prazo: data.prazo ?? '14dias',
          price: data.price ?? 0,
          checkoutId: data.checkoutId ?? '',
          deliveryUrl: data.deliveryUrl ?? null,
          createdAt: toDate(data.createdAt),
          projectStage: (data.projectStage ?? 'em_desenvolvimento') as ProjectStage,
          meetLink: data.meetLink ?? null,
          meetDate: data.meetDate ?? null,
          deployUrl: data.deployUrl ?? null,
          devProgress: data.devProgress ?? 0,
          revisionPaid: data.revisionPaid ?? false,
          developmentStartedAt: data.developmentStartedAt ? toDate(data.developmentStartedAt) : null,
          briefingNotes: data.briefingNotes,
          references: data.references,
          meetSlotId: data.meetSlotId,
          domainName: data.domainName,
        }
      })
      rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      setOrders(rows)
    } catch (err) {
      console.error('Failed to fetch orders', err)
    } finally {
      setLoading(false)
    }
  }, [user?.uid])

  useEffect(() => {
    if (!authLoading) fetchOrders()
  }, [authLoading, fetchOrders])

  const busy = authLoading || loading
  const count = orders.length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Meus pedidos"
        description={busy ? 'Carregando os projetos atribuídos a você.' : count === 0 ? 'Nenhum pedido atribuído a você ainda.' : `${count} ${count === 1 ? 'pedido atribuído' : 'pedidos atribuídos'} a você.`}
      />

      {busy ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2" aria-busy="true">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-[480px] rounded-2xl" />
          ))}
        </div>
      ) : count === 0 ? (
        <EmptyState icon={Briefcase} tone="cobalt" title="Nenhum pedido atribuído" description="Quando o admin atribuir um projeto a você, ele aparece aqui." />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {orders.map((order) => (
            <DevOrderCard key={order.id} order={order} onRefresh={fetchOrders} />
          ))}
        </div>
      )}
    </div>
  )
}
