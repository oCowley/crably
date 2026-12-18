'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { ArrowUpRight, DollarSign, Package, TrendingUp, Users } from 'lucide-react'
import { db } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { Avatar } from '@/components/ui/Avatar'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { AreaChart } from '@/components/charts/AreaChart'
import { DistributionBars } from '@/components/charts/DistributionBars'
import { formatDate, toDate } from '@/lib/dates'
import { formatBRL } from '@/lib/money'
import { PaymentBadge } from '@/components/admin/PaymentBadge'
import { adminStatusOf, isCancelled, orderGroupOf, paymentOf, productIdOf, type OrderStatusFields } from '@/lib/order-status'
import { PROJECT_STATUS_LABELS, type PaymentStatus, type ProjectStatus } from '@/types'

interface OrderDoc extends OrderStatusFields {
  id: string
  userId: string
  /** Em reais (pedidos do checkout atual). */
  price?: number
  productName?: string
  assignedDevId?: string
  createdAt: unknown
}

interface Recent {
  id: string
  product: string
  customer: string
  status: ProjectStatus
  payment: PaymentStatus
  cancelled: boolean
  date: string
}

interface Stats {
  totalCustomers: number
  totalRevenue: number
  totalOrders: number
  activeProjects: number
  ordersByMonth: { label: string; value: number }[]
  revenueByMonth: number[]
  customersByMonth: number[]
  statusDist: { key: string; label: string; value: number }[]
  recent: Recent[]
}

const PT_MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

function safeDate(v: unknown): Date | null {
  if (!v) return null
  const d = toDate(v)
  return Number.isNaN(d.getTime()) ? null : d
}

/** Variação percentual do mês atual sobre o anterior. */
function deltaPct(series: number[]) {
  const cur = series[series.length - 1] ?? 0
  const prev = series[series.length - 2] ?? 0
  if (prev === 0) return cur > 0 ? 100 : 0
  return Math.round(((cur - prev) / prev) * 100)
}

export default function AdminDashboardPage() {
  const { profile } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [ordersSnap, usersSnap, productsSnap] = await Promise.all([
          getDocs(collection(db, 'orders')),
          getDocs(query(collection(db, 'users'), where('role', '==', 'customer'))),
          getDocs(collection(db, 'products')),
        ])

        const productName: Record<string, string> = {}
        const productPriceCents: Record<string, number> = {}
        productsSnap.forEach((d) => {
          const p = d.data() as { name: string; price: number }
          productName[d.id] = p.name
          productPriceCents[d.id] = p.price
        })

        const userName: Record<string, string> = {}
        usersSnap.forEach((d) => {
          const u = d.data() as { name?: string; email?: string }
          userName[d.id] = u.name || u.email || d.id
        })

        const orders: OrderDoc[] = ordersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderDoc, 'id'>) }))

        // Produtos guardam centavos; pedidos do checkout guardam reais.
        const priceOf = (o: OrderDoc) => o.price ?? (productPriceCents[productIdOf(o)] ?? 0) / 100

        // Checkout abandonado não é venda: número e receita só contam o que foi pago
        const paidOrders = orders.filter((o) => paymentOf(o) === 'paid')
        const activeOrders = orders.filter((o) => orderGroupOf(o) === 'active')

        const now = new Date()
        const months = Array.from({ length: 6 }, (_, i) => {
          const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
          return { y: d.getFullYear(), m: d.getMonth(), label: PT_MONTHS[d.getMonth()] }
        })
        const monthIndex = (d: Date | null) => (d ? months.findIndex((k) => k.y === d.getFullYear() && k.m === d.getMonth()) : -1)

        const ordersByMonth = Array<number>(6).fill(0)
        const revenueByMonth = Array<number>(6).fill(0)
        const customersByMonth = Array<number>(6).fill(0)
        paidOrders.forEach((o) => {
          const i = monthIndex(safeDate(o.createdAt))
          if (i >= 0) {
            ordersByMonth[i] += 1
            revenueByMonth[i] += priceOf(o)
          }
        })
        usersSnap.forEach((d) => {
          const i = monthIndex(safeDate(d.data().createdAt))
          if (i >= 0) customersByMonth[i] += 1
        })

        const statusCount: Partial<Record<ProjectStatus, number>> = {}
        activeOrders.forEach((o) => {
          const s = adminStatusOf(o)
          statusCount[s] = (statusCount[s] ?? 0) + 1
        })

        const recent = [...orders]
          .sort((a, b) => (safeDate(b.createdAt)?.getTime() ?? 0) - (safeDate(a.createdAt)?.getTime() ?? 0))
          .slice(0, 5)
          .map((o) => {
            const d = safeDate(o.createdAt)
            return {
              id: o.id,
              product: o.productName ?? productName[productIdOf(o)] ?? productIdOf(o),
              customer: userName[o.userId] ?? o.userId,
              status: adminStatusOf(o),
              payment: paymentOf(o),
              cancelled: isCancelled(o),
              date: d ? formatDate(d) : 'Sem data',
            }
          })

        setStats({
          totalCustomers: usersSnap.size,
          totalOrders: paidOrders.length,
          totalRevenue: paidOrders.reduce((sum, o) => sum + priceOf(o), 0),
          activeProjects: activeOrders.filter((o) => !['completed', 'delivered'].includes(adminStatusOf(o))).length,
          ordersByMonth: months.map((k, i) => ({ label: k.label, value: ordersByMonth[i] })),
          revenueByMonth,
          customersByMonth,
          statusDist: (Object.entries(statusCount) as [ProjectStatus, number][])
            .map(([status, count]) => ({ key: status, label: PROJECT_STATUS_LABELS[status], value: count }))
            .sort((a, b) => b.value - a.value),
          recent,
        })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const firstName = profile?.name?.split(' ')[0] ?? null
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="space-y-8">
      <PageHeader eyebrow={`${today}. ${greeting}${firstName ? `, ${firstName}` : ''}`} title="Visão geral da operação" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {loading || !stats ? (
          Array.from({ length: 4 }).map((_, i) => <StatCard key={i} label="" value="" loading />)
        ) : (
          <>
            <StatCard
              label="Pedidos pagos"
              value={stats.totalOrders}
              tone="ink"
              icon={Package}
              sparkline={stats.ordersByMonth.map((m) => m.value)}
              delta={{ value: deltaPct(stats.ordersByMonth.map((m) => m.value)), label: 'novos vs. mês anterior' }}
              href="/admin/pedidos"
            />
            <StatCard label="Projetos ativos" value={stats.activeProjects} tone="neutral" icon={TrendingUp} />
            <StatCard
              label="Clientes"
              value={stats.totalCustomers}
              tone="neutral"
              icon={Users}
              delta={{ value: deltaPct(stats.customersByMonth), label: 'cadastros vs. mês anterior' }}
              href="/admin/clientes"
            />
            <StatCard
              label="Receita"
              value={stats.totalRevenue}
              format="currency"
              tone="brand"
              icon={DollarSign}
              sparkline={stats.revenueByMonth}
              delta={{ value: deltaPct(stats.revenueByMonth), label: 'vs. mês anterior' }}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <Card padding="none" className="flex flex-col overflow-hidden xl:col-span-3">
          <div className="px-5 pt-5">
            <CardHeader
              title="Pedidos recentes"
              description="Últimas 5 entradas"
              action={
                <Link href="/admin/pedidos" className="flex items-center gap-1 text-xs font-semibold text-brand-ink hover:underline">
                  Ver todos
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
              }
            />
          </div>
          {loading || !stats ? (
            <div className="divide-y divide-border px-5 pb-2" aria-busy="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-4">
                  <Skeleton variant="avatar" />
                  <div className="flex-1 space-y-2">
                    <Skeleton variant="text" className="w-1/2" />
                    <Skeleton variant="text" className="w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : stats.recent.length === 0 ? (
            <EmptyState icon={Package} size="sm" title="Nenhum pedido ainda" className="m-5" />
          ) : (
            <ul className="mt-2 divide-y divide-border">
              {stats.recent.map((o) => (
                <li key={o.id} className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-elevated">
                  <Avatar name={o.customer} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{o.product}</p>
                    <p className="truncate type-small text-muted">{o.customer}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {o.payment === 'paid' && !o.cancelled ? <StatusBadge status={o.status} size="sm" /> : <PaymentBadge payment={o.payment} cancelled={o.cancelled} />}
                    <span className="type-small text-muted">{o.date}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="flex flex-col gap-4 xl:col-span-2">
          <Card padding="none" className="p-5">
            <CardHeader title="Pedidos por mês" description="Últimos 6 meses" />
            <div className="mt-4">
              {loading || !stats ? (
                <Skeleton className="h-32" />
              ) : stats.ordersByMonth.every((m) => m.value === 0) ? (
                <p className="type-small py-6 text-center text-muted">Nenhum dado disponível.</p>
              ) : (
                <AreaChart data={stats.ordersByMonth} title="Pedidos por mês, últimos 6 meses" />
              )}
            </div>
          </Card>

          <Card padding="none" className="flex-1 p-5">
            <CardHeader title="Status dos projetos" description="Distribuição atual" />
            <div className="mt-5">
              {loading || !stats ? (
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} variant="text" />
                  ))}
                </div>
              ) : stats.statusDist.length === 0 ? (
                <p className="type-small text-muted">Nenhum projeto encontrado.</p>
              ) : (
                <DistributionBars rows={stats.statusDist} />
              )}
            </div>
          </Card>
        </div>
      </div>

      {!loading && stats && (
        <p className="type-small text-muted">
          Receita soma {formatBRL(stats.totalRevenue)} em {stats.totalOrders} {stats.totalOrders === 1 ? 'pedido pago' : 'pedidos pagos'}. Pedidos sem pagamento e reembolsados ficam de fora.
        </p>
      )}
    </div>
  )
}
