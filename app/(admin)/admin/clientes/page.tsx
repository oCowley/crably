'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { Search, ShoppingBag, Users, Wallet } from 'lucide-react'
import { db } from '@/lib/firebase'
import { Avatar } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { ResponsiveList, TD, TH, TR } from '@/components/ui/Table'
import { formatDate, toDate } from '@/lib/dates'
import { formatBRL } from '@/lib/money'
import { paymentOf, productIdOf } from '@/lib/order-status'
import type { Order, Product, UserProfile } from '@/types'

type ClientRow = {
  id: string
  name: string
  email: string
  createdAt: Date
  orders: number
  /** Em reais. */
  totalSpent: number
  lastOrder: Date | null
}

type PaidOrder = Order & { price?: number }

export default function ClientesPage() {
  const [clientes, setClientes] = useState<ClientRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function fetchData() {
      try {
        const [usersSnap, ordersSnap, productsSnap] = await Promise.all([
          getDocs(query(collection(db, 'users'), where('role', '==', 'customer'))),
          getDocs(collection(db, 'orders')),
          getDocs(collection(db, 'products')),
        ])

        const priceCents = new Map<string, number>()
        productsSnap.docs.forEach((d) => {
          priceCents.set(d.id, (d.data() as Product).price)
        })

        const paidOrders = ordersSnap.docs.filter((d) => paymentOf(d.data()) === 'paid').map((d) => ({ id: d.id, ...d.data() }) as PaidOrder)

        const rows: ClientRow[] = usersSnap.docs.map((d) => {
          const user = { id: d.id, ...d.data() } as UserProfile
          const userOrders = paidOrders.filter((o) => o.userId === user.id)
          // pedidos do checkout guardam reais; produtos guardam centavos
          const totalSpent = userOrders.reduce((sum, o) => sum + (o.price ?? (priceCents.get(productIdOf(o)) ?? 0) / 100), 0)
          const dates = userOrders.map((o) => toDate(o.createdAt)).sort((a, b) => b.getTime() - a.getTime())

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            createdAt: toDate(user.createdAt),
            orders: userOrders.length,
            totalSpent,
            lastOrder: dates[0] ?? null,
          }
        })

        rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        setClientes(rows)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const q = search.trim().toLowerCase()
  const filtered = q ? clientes.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)) : clientes

  const totalSpent = clientes.reduce((s, c) => s + c.totalSpent, 0)
  const comPedidos = clientes.filter((c) => c.orders > 0).length
  const ticketMedio = comPedidos > 0 ? Math.round(totalSpent / comPedidos) : 0

  return (
    <div className="space-y-8">
      <PageHeader title="Clientes" description="Histórico e informações dos clientes cadastrados." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total de clientes" value={clientes.length} tone="neutral" icon={Users} loading={loading} />
        <StatCard label="Com pedidos" value={comPedidos} tone="ink" icon={ShoppingBag} loading={loading} />
        <StatCard label="Receita gerada" value={totalSpent} format="currency" tone="brand" icon={Wallet} loading={loading} />
        <StatCard label="Ticket médio" value={ticketMedio} format="currency" tone="ink" loading={loading} />
      </div>

      <Card padding="none" className="p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <h2 className="flex-1 font-display text-base font-bold text-foreground">Todos os clientes</h2>
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail" iconLeft={Search} size="sm" wrapperClassName="sm:w-72" aria-label="Buscar cliente" />
        </div>

        <ResponsiveList
          rows={filtered}
          keyOf={(c) => c.id}
          loading={loading}
          cols={6}
          emptyState={<EmptyState icon={Users} size="sm" title={search ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado ainda'} />}
          head={
            <TR>
              <TH>Cliente</TH>
              <TH>E-mail</TH>
              <TH>Cadastro</TH>
              <TH className="text-center">Pedidos</TH>
              <TH>Total gasto</TH>
              <TH>Último pedido</TH>
            </TR>
          }
          renderRow={(c) => (
            <TR key={c.id}>
              <TD>
                <div className="flex items-center gap-2.5">
                  <Avatar name={c.name} size="sm" />
                  <span className="font-medium text-foreground">{c.name}</span>
                </div>
              </TD>
              <TD className="text-secondary">{c.email}</TD>
              <TD className="type-small text-muted">{formatDate(c.createdAt)}</TD>
              <TD className="text-center text-secondary">{c.orders}</TD>
              <TD className="font-medium text-foreground">{c.totalSpent > 0 ? formatBRL(c.totalSpent) : <span className="font-normal text-muted">Sem compras</span>}</TD>
              <TD className="type-small text-muted">{c.lastOrder ? formatDate(c.lastOrder) : 'Sem pedidos'}</TD>
            </TR>
          )}
          renderCard={(c) => (
            <div className="bento-card flex items-center gap-3 p-4">
              <Avatar name={c.name} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                <p className="truncate type-small text-muted">{c.email}</p>
                <p className="type-small mt-0.5 text-muted">
                  {c.orders} {c.orders === 1 ? 'pedido' : 'pedidos'}, {c.totalSpent > 0 ? formatBRL(c.totalSpent) : 'sem compras'}
                </p>
              </div>
            </div>
          )}
        />
      </Card>
    </div>
  )
}
