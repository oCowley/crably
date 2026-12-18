'use client'

import { useEffect, useState } from 'react'
import { addDoc, collection, deleteField, doc, getDocs, runTransaction, serverTimestamp, updateDoc } from 'firebase/firestore'
import { Ban, Eye, Package, Pencil, RotateCcw, Search } from 'lucide-react'
import { db } from '@/lib/firebase'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { ResponsiveList, TD, TH, TR } from '@/components/ui/Table'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { OrderEditSheet, type OrderSavePayload } from '@/components/admin/OrderEditSheet'
import { OrderViewModal } from '@/components/admin/OrderViewModal'
import { PaymentBadge } from '@/components/admin/PaymentBadge'
import type { AdminOrderRow, DevOption } from '@/components/admin/types'
import { formatDate, toDate } from '@/lib/dates'
import { formatBRL } from '@/lib/money'
import { adminOrderPatch, adminStatusOf, isCancelled, orderGroupOf, paymentOf, productIdOf, stageOf, type OrderGroup } from '@/lib/order-status'
import { PROJECT_STATUS_LABELS } from '@/types'

type Filter = OrderGroup | 'todos'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'active', label: 'Pagos' },
  { value: 'unpaid', label: 'Não pagos' },
  { value: 'closed', label: 'Encerrados' },
  { value: 'todos', label: 'Todos' },
]

export default function PedidosPage() {
  const { toast } = useToast()
  const [orders, setOrders] = useState<AdminOrderRow[]>([])
  const [devs, setDevs] = useState<DevOption[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('active')
  const [saving, setSaving] = useState(false)
  const [viewing, setViewing] = useState<AdminOrderRow | null>(null)
  const [viewOpen, setViewOpen] = useState(false)
  const [editing, setEditing] = useState<AdminOrderRow | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [cancelling, setCancelling] = useState<AdminOrderRow | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelBusy, setCancelBusy] = useState(false)

  useEffect(() => {
    async function fetchAll() {
      const [ordersSnap, usersSnap, productsSnap, detailsSnap] = await Promise.all([
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'orderDetails')),
      ])

      const userMap = new Map(usersSnap.docs.map((d) => [d.id, d.data() as { name: string; email: string; role: string }]))
      const productMap = new Map(productsSnap.docs.map((d) => [d.id, d.data() as { name: string; price: number }]))
      // orderDetails é indexado por orderId
      const detailsMap = new Map(detailsSnap.docs.map((d) => [d.data().orderId as string, d.data() as { businessName: string }]))

      const devUsers: DevOption[] = usersSnap.docs
        .filter((d) => ['developer', 'admin'].includes(d.data().role as string))
        .map((d) => ({ id: d.id, name: d.data().name as string }))

      const rows: AdminOrderRow[] = ordersSnap.docs.map((d) => {
        const data = d.data()
        const customer = userMap.get(data.userId) ?? { name: 'Desconhecido', email: '' }
        const product = productMap.get(productIdOf(data)) ?? { name: data.productName ?? 'Produto desconhecido', price: 0 }
        const details = detailsMap.get(d.id)
        const dev = data.assignedDevId ? userMap.get(data.assignedDevId) : null

        return {
          id: d.id,
          userId: data.userId,
          productId: productIdOf(data),
          assignedDevId: data.assignedDevId ?? null,
          customer: customer.name,
          email: customer.email,
          product: product.name,
          status: adminStatusOf(data),
          payment: paymentOf(data),
          group: orderGroupOf(data),
          cancelled: isCancelled(data),
          devName: dev?.name ?? null,
          date: toDate(data.createdAt),
          // pedidos do checkout guardam reais; produtos guardam centavos
          price: (data.price as number | undefined) ?? product.price / 100,
          businessName: details?.businessName ?? '',
          adminNotes: data.adminNotes ?? '',
          deployUrl: data.deployUrl ?? null,
          projectStage: stageOf(data),
        }
      })

      rows.sort((a, b) => b.date.getTime() - a.date.getTime())
      setOrders(rows)
      setDevs(devUsers)
    }

    fetchAll().finally(() => setLoading(false))
  }, [])

  async function handleSave({ id, payment, status, devId, notes: adminNotes, deployUrl, projectStage }: OrderSavePayload) {
    setSaving(true)
    try {
      const prev = orders.find((o) => o.id === id)!
      const ref = doc(db, 'orders', id)

      // Lê o pedido na hora de salvar: o webhook pode ter liberado o pagamento com a tela aberta
      const saved = await runTransaction(db, async (tx) => {
        const live = (await tx.get(ref)).data() ?? {}
        const patch = adminOrderPatch(paymentOf(live), { payment: prev.payment, status: prev.status, stage: prev.projectStage }, { payment, status, stage: projectStage })
        tx.update(ref, { ...patch, assignedDevId: devId ?? null, adminNotes, deployUrl: deployUrl || null, updatedAt: serverTimestamp() })
        return { ...live, ...patch }
      })
      const next = { payment: paymentOf(saved), status: adminStatusOf(saved), projectStage: stageOf(saved), group: orderGroupOf(saved), cancelled: isCancelled(saved) }

      if (prev.status !== next.status && next.status !== 'pending_payment') {
        await addDoc(collection(db, 'projectUpdates'), {
          orderId: id,
          status: next.status,
          note: `Status atualizado para: ${PROJECT_STATUS_LABELS[next.status]}`,
          createdAt: serverTimestamp(),
        })
      }

      const dev = devId ? devs.find((d) => d.id === devId) : null
      setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...next, assignedDevId: devId, devName: dev?.name ?? null, adminNotes, deployUrl: deployUrl || null } : o)))
      setEditOpen(false)
      toast({ tone: 'success', title: 'Pedido atualizado' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível salvar', description: 'Tente novamente em instantes.' })
    } finally {
      setSaving(false)
    }
  }

  /* O pedido nunca é apagado: é o registro da venda (pagamento, cliente, o que foi contratado). */
  async function setCancelled(order: AdminOrderRow, cancelled: boolean) {
    setCancelBusy(true)
    try {
      await updateDoc(doc(db, 'orders', order.id), { cancelledAt: cancelled ? serverTimestamp() : deleteField(), updatedAt: serverTimestamp() })
      setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, cancelled, group: orderGroupOf({ paymentStatus: o.payment, cancelledAt: cancelled }) } : o)))
      setCancelOpen(false)
      toast({ tone: 'neutral', title: cancelled ? 'Pedido cancelado' : 'Pedido reativado', description: order.customer })
    } catch {
      toast({ tone: 'danger', title: cancelled ? 'Não foi possível cancelar o pedido' : 'Não foi possível reativar o pedido' })
    } finally {
      setCancelBusy(false)
    }
  }

  function openView(o: AdminOrderRow) {
    setViewing(o)
    setViewOpen(true)
  }
  function openEdit(o: AdminOrderRow) {
    setViewOpen(false)
    setEditing(o)
    setEditOpen(true)
  }
  function openCancel(o: AdminOrderRow) {
    setCancelling(o)
    setCancelOpen(true)
  }

  const q = search.trim().toLowerCase()
  const inFilter = filter === 'todos' ? orders : orders.filter((o) => o.group === filter)
  const filtered = q
    ? inFilter.filter((o) => o.customer.toLowerCase().includes(q) || o.email.toLowerCase().includes(q) || o.product.toLowerCase().includes(q) || o.id.toLowerCase().includes(q))
    : inFilter

  const active = orders.filter((o) => o.group === 'active')
  const inProgress = active.filter((o) => ['in_progress', 'review', 'assigned'].includes(o.status)).length
  const waitingDev = active.filter((o) => ['queued', 'paid'].includes(o.status)).length
  const done = active.filter((o) => ['completed', 'delivered'].includes(o.status)).length

  const actions = (o: AdminOrderRow) => (
    <div className="flex items-center justify-end gap-0.5">
      <Button variant="ghost" size="icon" onClick={() => openView(o)} aria-label={`Ver pedido de ${o.customer}`}>
        <Eye size={15} />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => openEdit(o)} aria-label={`Editar pedido de ${o.customer}`}>
        <Pencil size={15} />
      </Button>
      {o.cancelled ? (
        <Button variant="ghost" size="icon" onClick={() => setCancelled(o, false)} disabled={cancelBusy} aria-label={`Reativar pedido de ${o.customer}`}>
          <RotateCcw size={14} />
        </Button>
      ) : (
        <Button variant="ghost" size="icon" onClick={() => openCancel(o)} aria-label={`Cancelar pedido de ${o.customer}`} className="hover:text-danger">
          <Ban size={14} />
        </Button>
      )}
    </div>
  )

  return (
    <div className="space-y-8">
      <PageHeader title="Pedidos" description="Gerencie projetos e atribua desenvolvedores." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Projetos pagos" value={active.length} tone="neutral" loading={loading} />
        <StatCard label="Em andamento" value={inProgress} tone="ink" loading={loading} />
        <StatCard label="Aguardando dev" value={waitingDev} tone="brand" loading={loading} />
        <StatCard label="Concluídos" value={done} tone="success" loading={loading} />
      </div>

      <Card padding="none" className="p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Tabs
            value={filter}
            onChange={setFilter}
            items={FILTERS.map((f) => ({ ...f, count: f.value === 'todos' ? orders.length : orders.filter((o) => o.group === f.value).length }))}
            size="sm"
            aria-label="Filtrar pedidos"
            className="min-w-0 flex-1"
          />
          <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por cliente, produto ou ID" iconLeft={Search} size="sm" wrapperClassName="sm:w-72" aria-label="Buscar pedido" />
        </div>

        <ResponsiveList
          rows={filtered}
          keyOf={(o) => o.id}
          loading={loading}
          cols={9}
          emptyState={
            <EmptyState icon={Package} size="sm" title={search ? 'Nenhum pedido encontrado' : 'Nenhum pedido aqui'} description={search ? 'Tente outro termo ou outra aba.' : undefined} />
          }
          head={
            <TR>
              <TH>ID</TH>
              <TH>Cliente</TH>
              <TH>Produto</TH>
              <TH>Dev</TH>
              <TH>Pagamento</TH>
              <TH>Status</TH>
              <TH>Valor</TH>
              <TH>Data</TH>
              <TH className="text-right">
                <span className="sr-only">Ações</span>
              </TH>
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
              <TD>{o.devName ? <span className="text-secondary">{o.devName}</span> : <span className="type-small text-muted">Sem dev</span>}</TD>
              <TD>
                <PaymentBadge payment={o.payment} cancelled={o.cancelled} />
              </TD>
              <TD>{o.status === 'pending_payment' ? <span className="type-small text-muted">Sem projeto</span> : <StatusBadge status={o.status} size="sm" />}</TD>
              <TD className="font-medium text-foreground">{formatBRL(o.price)}</TD>
              <TD className="type-small text-muted">{formatDate(o.date)}</TD>
              <TD>{actions(o)}</TD>
            </TR>
          )}
          renderCard={(o) => (
            <div className="bento-card space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-muted">{o.id.slice(0, 8)}</span>
                <span className="flex flex-wrap justify-end gap-1">
                  <PaymentBadge payment={o.payment} cancelled={o.cancelled} />
                  {o.status !== 'pending_payment' && <StatusBadge status={o.status} size="sm" />}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Avatar name={o.customer} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{o.customer}</p>
                  <p className="truncate type-small text-muted">{o.product}</p>
                </div>
              </div>
              <div className="flex items-center justify-between type-small text-muted">
                <span>{formatDate(o.date)}</span>
                <span className="text-sm font-medium text-foreground">{formatBRL(o.price)}</span>
              </div>
              {actions(o)}
            </div>
          )}
        />
      </Card>

      <OrderViewModal open={viewOpen} onClose={() => setViewOpen(false)} order={viewing} onEdit={openEdit} />
      <OrderEditSheet open={editOpen} onClose={() => setEditOpen(false)} order={editing} devs={devs} saving={saving} onSave={handleSave} />
      <ConfirmModal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => cancelling && setCancelled(cancelling, true)}
        loading={cancelBusy}
        title="Cancelar pedido?"
        description={
          cancelling ? (
            <>
              O pedido <span className="font-mono text-foreground">{cancelling.id.slice(0, 8)}</span> de <span className="font-medium text-foreground">{cancelling.customer}</span> sai dos projetos ativos. O registro fica em Encerrados e pode ser reativado.
              {cancelling.payment === 'paid' && ' O pagamento não é devolvido sozinho: faça o reembolso no painel do Asaas.'}
            </>
          ) : undefined
        }
        confirmLabel="Cancelar pedido"
      />
    </div>
  )
}
