'use client'

import { useState } from 'react'
import { ArrowUpRight, DollarSign, Package, TrendingUp, Users } from 'lucide-react'
import { AppShell } from '@/components/shell/AppShell'
import { adminNav } from '@/components/shell/nav.admin'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ResponsiveList, TD, TH, TR } from '@/components/ui/Table'
import { AreaChart } from '@/components/charts/AreaChart'
import { DistributionBars } from '@/components/charts/DistributionBars'
import { DevCard, type Dev } from '@/components/admin/DevCard'
import { DevOrderCard } from '@/components/admin/DevOrderCard'
import { OrderEditSheet } from '@/components/admin/OrderEditSheet'
import { OrderViewModal } from '@/components/admin/OrderViewModal'
import { ProductSheet } from '@/components/admin/ProductSheet'
import { SlotCard, type SlotWithMeta } from '@/components/admin/SlotCard'
import type { AdminOrderRow, ProductWithStats } from '@/components/admin/types'
import { NewTicketModal } from '@/components/tickets/NewTicketModal'
import { TicketDetailModal } from '@/components/tickets/TicketDetailModal'
import { TicketRow } from '@/components/tickets/TicketRow'
import { formatDate } from '@/lib/dates'
import { formatBRL } from '@/lib/money'
import type { Ticket } from '@/lib/tickets'
import type { DashboardOrder } from '@/types'

/* Instante fixo: evita divergência servidor/cliente nos textos relativos. */
const now = new Date('2026-10-13T09:00:00').getTime()
const daysAgo = (n: number) => new Date(now - n * 86_400_000)

const ORDERS: AdminOrderRow[] = [
  { id: 'ord_8f21ac90', userId: 'u1', productId: 'p1', assignedDevId: 'd1', customer: 'Construtora Prisma', email: 'contato@prisma.com.br', product: 'Site Institucional', status: 'in_progress', payment: 'paid', group: 'active', cancelled: false, devName: 'Ana Paula Costa', date: daysAgo(3), price: 2245.5, businessName: 'Prisma Engenharia Ltda', adminNotes: 'Cliente pediu prioridade na página de obras.', deployUrl: 'prisma-preview.vercel.app', projectStage: 'em_desenvolvimento' },
  { id: 'ord_3c7d0e12', userId: 'u2', productId: 'p2', assignedDevId: null, customer: 'Clínica Vitalis', email: 'ola@vitalis.med.br', product: 'Landing Page', status: 'paid', payment: 'paid', group: 'active', cancelled: false, devName: null, date: daysAgo(1), price: 997, businessName: '', adminNotes: '', deployUrl: null, projectStage: 'briefing' },
  { id: 'ord_b19e44f7', userId: 'u3', productId: 'p3', assignedDevId: 'd2', customer: 'Loja Aurora', email: 'time@lojaaurora.com', product: 'E-commerce', status: 'completed', payment: 'paid', group: 'active', cancelled: false, devName: 'Bruno Almeida', date: daysAgo(20), price: 2997, businessName: 'Aurora Comércio', adminNotes: '', deployUrl: null, projectStage: 'entregue' },
]

const DEVS: Dev[] = [
  { id: 'd1', name: 'Ana Paula Costa', email: 'ana@crably.dev', specialty: ['UI/UX', 'Figma', 'CSS', 'React'], activeProjects: 1, completedProjects: 22, joinedAt: '2023-08-10', status: 'ocupado', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=47' },
  { id: 'd2', name: 'Bruno Almeida', email: 'bruno@crably.dev', specialty: ['React', 'Next.js', 'Node.js'], activeProjects: 0, completedProjects: 31, joinedAt: '2023-05-12', status: 'online', lastSeen: null },
  { id: 'd3', name: 'Mariana Rocha', email: 'mariana@crably.dev', specialty: ['TypeScript', 'React'], activeProjects: 0, completedProjects: 12, joinedAt: '2024-01-28', status: 'offline', lastSeen: null },
]

const SLOTS: SlotWithMeta[] = [
  { id: 's1', date: '2026-10-14', hour: '09:00', available: true },
  { id: 's2', date: '2026-10-14', hour: '10:00', available: false, orderId: 'ord_3c7d0e12' },
  { id: 's3', date: '2026-10-14', hour: '14:00', available: false, orderId: 'ord_8f21ac90', meetLink: 'https://meet.google.com/abc-defg-hij' },
  { id: 's4', date: '2026-10-14', hour: '16:00', available: false, orderId: 'ord_b19e44f7', meetLink: 'https://meet.google.com/xyz-1234-abc', concluded: true },
]

const DEV_ORDERS: DashboardOrder[] = [
  { id: 'o1', userId: 'u1', assignedDevId: 'd1', productName: 'Site Institucional', productType: 'institucional', projectName: 'Construtora Prisma', briefing: 'Site institucional com cinco páginas, foco em captação de leads e um portfólio de obras.', reference: 'prisma.com.br', prazo: '7dias', price: 2245.5, checkoutId: 'chk', deliveryUrl: null, createdAt: daysAgo(5), projectStage: 'em_desenvolvimento', meetLink: null, meetDate: null, deployUrl: 'prisma-preview.vercel.app', devProgress: 2, revisionPaid: false, developmentStartedAt: daysAgo(2), briefingNotes: 'Tons terrosos, destaque para as obras comerciais.', references: ['https://example.com', 'https://example.org'] },
  { id: 'o2', userId: 'u3', assignedDevId: 'd1', productName: 'E-commerce', productType: 'ecommerce', projectName: 'Loja Aurora', briefing: 'Loja com catálogo de 40 produtos e checkout PIX.', reference: '', prazo: '14dias', price: 2997, checkoutId: 'chk', deliveryUrl: null, createdAt: daysAgo(18), projectStage: 'aguardando_dominio', meetLink: null, meetDate: null, deployUrl: 'aurora-preview.vercel.app', devProgress: 4, revisionPaid: true, developmentStartedAt: daysAgo(15), domainName: 'lojaaurora.com.br' },
]

const TICKETS: Ticket[] = [
  { id: 'tk_8a7f2c1d', subject: 'Formulário de contato não envia', description: 'Ao clicar em enviar nada acontece.', category: 'problema_tecnico', status: 'aberto', priority: 'alta', orderId: 'ord_8f21ac90', orderName: null, userName: 'Construtora Prisma', userEmail: 'contato@prisma.com.br', messageCount: 2, date: daysAgo(0) },
  { id: 'tk_3b2e9f0a', subject: 'Trocar foto da equipe', description: '', category: 'outro', status: 'em_andamento', priority: 'media', orderId: null, orderName: null, userName: 'Loja Aurora', userEmail: 'time@lojaaurora.com', messageCount: 0, date: daysAgo(2) },
]

const PRODUCT: ProductWithStats = {
  id: 'p1',
  name: 'Site Institucional',
  slug: 'site-institucional',
  price: 149700,
  description: 'Presença profissional com páginas de serviços, sobre e contato.',
  images: [],
  references: [{ title: 'Example', url: 'https://example.com' }],
  sales: 12,
}

const MONTHLY = [
  { label: 'Mai', value: 2 },
  { label: 'Jun', value: 4 },
  { label: 'Jul', value: 3 },
  { label: 'Ago', value: 6 },
  { label: 'Set', value: 5 },
  { label: 'Out', value: 8 },
]

function Preview() {
  const [viewOpen, setViewOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [productOpen, setProductOpen] = useState(false)
  const [newTicketOpen, setNewTicketOpen] = useState(false)
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [ticketOpen, setTicketOpen] = useState(false)
  const [links, setLinks] = useState<Record<string, string>>({})

  return (
    <div className="space-y-12">
      <section className="space-y-6" data-section="dashboard">
        <PageHeader eyebrow="Preview. Boa tarde, Oliver" title="Visão geral da operação" />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard label="Pedidos" value={28} tone="brand" icon={Package} sparkline={MONTHLY.map((m) => m.value)} delta={{ value: 60, label: 'novos vs. mês anterior' }} href="#" />
          <StatCard label="Projetos ativos" value={9} tone="ink" icon={TrendingUp} />
          <StatCard label="Clientes" value={41} tone="neutral" icon={Users} delta={{ value: -12, label: 'cadastros vs. mês anterior' }} />
          <StatCard label="Receita" value={61240} format="currency" tone="brand" icon={DollarSign} sparkline={[3, 5, 4, 8, 7, 11]} delta={{ value: 24, label: 'vs. mês anterior' }} />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
          <Card padding="none" className="overflow-hidden xl:col-span-3">
            <div className="px-5 pt-5">
              <CardHeader
                title="Pedidos recentes"
                description="Últimas 5 entradas"
                action={
                  <span className="flex items-center gap-1 text-xs font-semibold text-brand-ink">
                    Ver todos
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </span>
                }
              />
            </div>
            <ul className="mt-2 divide-y divide-border">
              {ORDERS.map((o) => (
                <li key={o.id} className="flex items-center gap-4 px-5 py-3.5">
                  <Avatar name={o.customer} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{o.product}</p>
                    <p className="truncate type-small text-muted">{o.customer}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={o.status} size="sm" />
                    <span className="type-small text-muted">{formatDate(o.date)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <div className="flex flex-col gap-4 xl:col-span-2">
            <Card padding="none" className="p-5">
              <CardHeader title="Pedidos por mês" description="Últimos 6 meses" />
              <div className="mt-4">
                <AreaChart data={MONTHLY} title="Pedidos por mês" />
              </div>
            </Card>
            <Card padding="none" className="flex-1 p-5">
              <CardHeader title="Status dos projetos" description="Distribuição atual" />
              <div className="mt-5">
                <DistributionBars
                  rows={[
                    { key: 'in_progress', label: 'Em Desenvolvimento', value: 9 },
                    { key: 'completed', label: 'Concluído', value: 14 },
                    { key: 'queued', label: 'Na Fila', value: 3 },
                    { key: 'review', label: 'Em Revisão', value: 2 },
                  ]}
                />
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-6" data-section="pedidos">
        <PageHeader
          title="Pedidos"
          description="ResponsiveList, OrderViewModal, OrderEditSheet e ConfirmModal."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setViewOpen(true)}>
                Ver pedido
              </Button>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                Editar pedido
              </Button>
              <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                Cancelar pedido
              </Button>
            </div>
          }
        />
        <Card padding="none" className="p-5">
          <ResponsiveList
            rows={ORDERS}
            keyOf={(o) => o.id}
            cols={7}
            head={
              <TR>
                <TH>ID</TH>
                <TH>Cliente</TH>
                <TH>Produto</TH>
                <TH>Dev</TH>
                <TH>Status</TH>
                <TH>Valor</TH>
                <TH>Data</TH>
              </TR>
            }
            renderRow={(o) => (
              <TR key={o.id}>
                <TD className="font-mono text-xs text-muted">{o.id.slice(0, 8)}</TD>
                <TD>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={o.customer} size="xs" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{o.customer}</p>
                      <p className="truncate type-small text-muted">{o.email}</p>
                    </div>
                  </div>
                </TD>
                <TD className="text-secondary">{o.product}</TD>
                <TD>{o.devName ?? <span className="type-small text-muted">Sem dev</span>}</TD>
                <TD>
                  <StatusBadge status={o.status} size="sm" />
                </TD>
                <TD className="font-medium text-foreground">{formatBRL(o.price)}</TD>
                <TD className="type-small text-muted">{formatDate(o.date)}</TD>
              </TR>
            )}
            renderCard={(o) => (
              <div className="bento-card space-y-2 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted">{o.id.slice(0, 8)}</span>
                  <StatusBadge status={o.status} size="sm" />
                </div>
                <p className="text-sm font-medium text-foreground">{o.customer}</p>
                <p className="type-small text-muted">
                  {o.product}, {formatBRL(o.price)}
                </p>
              </div>
            )}
          />
        </Card>
      </section>

      <section className="space-y-6" data-section="devs">
        <PageHeader eyebrow="Equipe" title="Desenvolvedores" description="DevCard com presença real no avatar." />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {DEVS.map((d) => (
            <DevCard key={d.id} dev={d} onEdit={() => undefined} onDelete={() => undefined} onViewProjects={() => undefined} />
          ))}
        </div>
      </section>

      <section className="space-y-6" data-section="agenda">
        <PageHeader eyebrow="Agenda" title="Horários do dia" description="SlotCard nos quatro estados." />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {SLOTS.map((s) => (
            <SlotCard key={s.id} slot={s} link={links[s.id] ?? ''} confirming={false} concluding={false} onDelete={() => undefined} onLinkChange={(id, v) => setLinks((p) => ({ ...p, [id]: v }))} onConfirm={() => undefined} onConclude={() => undefined} />
          ))}
        </div>
      </section>

      <section className="space-y-6" data-section="meus-pedidos">
        <PageHeader title="Meus pedidos" description="DevOrderCard com progresso clicável e domínio." />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {DEV_ORDERS.map((o) => (
            <DevOrderCard key={o.id} order={o} onRefresh={() => undefined} />
          ))}
        </div>
      </section>

      <section className="space-y-6" data-section="tickets">
        <PageHeader
          title="Tickets"
          description="TicketRow com cliente e prioridade, modais no modo admin."
          actions={
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setProductOpen(true)}>
                Novo site
              </Button>
              <Button onClick={() => setNewTicketOpen(true)}>Novo ticket</Button>
            </div>
          }
        />
        <Card padding="none" className="overflow-hidden">
          <ul className="divide-y divide-border">
            {TICKETS.map((t) => (
              <li key={t.id}>
                <TicketRow
                  ticket={t}
                  showCustomer
                  onClick={() => {
                    setTicket(t)
                    setTicketOpen(true)
                  }}
                />
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <OrderViewModal open={viewOpen} onClose={() => setViewOpen(false)} order={ORDERS[0]} onEdit={() => { setViewOpen(false); setEditOpen(true) }} />
      <OrderEditSheet open={editOpen} onClose={() => setEditOpen(false)} order={ORDERS[0]} devs={[{ id: 'd1', name: 'Ana Paula Costa' }, { id: 'd2', name: 'Bruno Almeida' }]} saving={false} onSave={() => setEditOpen(false)} />
      <ConfirmModal open={confirmOpen} onClose={() => setConfirmOpen(false)} onConfirm={() => setConfirmOpen(false)} title="Cancelar pedido?" description="O pedido ord_8f21 de Construtora Prisma será removido. Esta ação não pode ser desfeita." confirmLabel="Remover pedido" />
      <ProductSheet open={productOpen} onClose={() => setProductOpen(false)} product={PRODUCT} onUpdated={() => setProductOpen(false)} />
      <NewTicketModal mode="admin" open={newTicketOpen} onClose={() => setNewTicketOpen(false)} customers={[{ id: 'u1', name: 'Construtora Prisma', email: 'contato@prisma.com.br' }]} saving={false} onSave={() => setNewTicketOpen(false)} />
      <TicketDetailModal
        open={ticketOpen}
        onClose={() => setTicketOpen(false)}
        ticket={ticket}
        showCustomer
        actions={
          <div className="mr-auto flex gap-1.5">
            <Button size="sm" variant="secondary" disabled>
              Aberto
            </Button>
            <Button size="sm" variant="secondary">
              Em andamento
            </Button>
            <Button size="sm" variant="secondary">
              Resolvido
            </Button>
          </div>
        }
      />
    </div>
  )
}

export default function AdminPreview() {
  return (
    <AppShell config={adminNav}>
      <Preview />
    </AppShell>
  )
}
