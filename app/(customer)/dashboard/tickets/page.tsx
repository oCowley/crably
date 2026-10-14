'use client'

import { useEffect, useState } from 'react'
import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore'
import { AlertCircle, CheckCircle2, Clock, LifeBuoy, Plus } from 'lucide-react'
import { db } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { NewTicketModal, type NewTicketData, type OrderOption } from '@/components/tickets/NewTicketModal'
import { TicketDetailModal } from '@/components/tickets/TicketDetailModal'
import { TicketRow } from '@/components/tickets/TicketRow'
import { toDate } from '@/lib/dates'
import { TICKET_STATUS_LABELS, type Ticket, type TicketCategory, type TicketPriority, type TicketStatus } from '@/lib/tickets'

type Filter = TicketStatus | 'todos'

export default function TicketsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [orders, setOrders] = useState<OrderOption[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)
  const [viewing, setViewing] = useState<Ticket | null>(null)
  const [viewOpen, setViewOpen] = useState(false)
  const [filter, setFilter] = useState<Filter>('todos')

  const uid = user?.uid

  useEffect(() => {
    if (!uid) return

    async function load() {
      try {
        const [ticketsSnap, ordersSnap] = await Promise.all([
          getDocs(query(collection(db, 'tickets'), where('userId', '==', uid))),
          getDocs(query(collection(db, 'orders'), where('userId', '==', uid))),
        ])

        // mapa de nomes de produto para exibir o pedido
        const productIds = [...new Set(ordersSnap.docs.map((d) => d.data().productId as string))]
        const productMap: Record<string, string> = {}
        if (productIds.length) {
          const prodSnaps = await getDocs(collection(db, 'products'))
          prodSnaps.forEach((d) => {
            productMap[d.id] = d.data().name as string
          })
        }

        const orderOptions: OrderOption[] = ordersSnap.docs.map((d) => ({
          id: d.id,
          name: productMap[d.data().productId] ?? `Pedido ${d.id.slice(0, 6)}`,
        }))

        const orderMap = new Map(orderOptions.map((o) => [o.id, o.name]))

        const rows: Ticket[] = ticketsSnap.docs.map((d) => {
          const data = d.data()
          return {
            id: d.id,
            subject: data.subject,
            description: data.description ?? '',
            category: (data.category as TicketCategory) ?? 'outro',
            status: data.status as TicketStatus,
            priority: data.priority as TicketPriority,
            orderId: data.orderId ?? null,
            orderName: data.orderId ? (orderMap.get(data.orderId) ?? null) : null,
            date: toDate(data.createdAt),
          }
        })

        rows.sort((a, b) => b.date.getTime() - a.date.getTime())
        setTickets(rows)
        setOrders(orderOptions)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [uid])

  async function handleCreate(data: NewTicketData) {
    if (!uid) return
    setSaving(true)
    try {
      const ref = await addDoc(collection(db, 'tickets'), {
        userId: uid,
        subject: data.subject,
        description: data.description,
        category: data.category,
        status: 'aberto' as TicketStatus,
        priority: 'media' as TicketPriority,
        orderId: data.orderId || null,
        createdAt: serverTimestamp(),
        messageCount: 0,
      })

      const newTicket: Ticket = {
        id: ref.id,
        subject: data.subject,
        description: data.description,
        category: data.category,
        status: 'aberto',
        priority: 'media',
        orderId: data.orderId || null,
        orderName: data.orderId ? (orders.find((o) => o.id === data.orderId)?.name ?? null) : null,
        date: new Date(),
      }

      setTickets((prev) => [newTicket, ...prev])
      setCreating(false)
      setViewing(newTicket)
      setViewOpen(true)
      toast({ tone: 'success', title: 'Chamado aberto', description: 'Respondemos pelo seu e-mail em até 24h úteis.' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível abrir o chamado', description: 'Tente novamente em instantes.' })
    } finally {
      setSaving(false)
    }
  }

  function openTicket(ticket: Ticket) {
    setViewing(ticket)
    setViewOpen(true)
  }

  const filtered = filter === 'todos' ? tickets : tickets.filter((t) => t.status === filter)
  const abertos = tickets.filter((t) => t.status === 'aberto').length
  const emAndamento = tickets.filter((t) => t.status === 'em_andamento').length
  const resolvidos = tickets.filter((t) => t.status === 'resolvido').length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Suporte"
        description="Abra chamados e acompanhe o status do atendimento."
        actions={
          <Button iconLeft={Plus} onClick={() => setCreating(true)}>
            Abrir chamado
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Abertos" value={abertos} tone="brand" icon={AlertCircle} loading={loading} />
        <StatCard label="Em andamento" value={emAndamento} tone="cobalt" icon={Clock} loading={loading} />
        <StatCard label="Resolvidos" value={resolvidos} tone="success" icon={CheckCircle2} loading={loading} />
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-border px-5 pt-3">
          <Tabs<Filter>
            value={filter}
            onChange={setFilter}
            variant="underline"
            size="sm"
            items={[
              { value: 'todos', label: 'Todos', count: tickets.length },
              { value: 'aberto', label: 'Abertos', count: abertos },
              { value: 'em_andamento', label: 'Em andamento', count: emAndamento },
              { value: 'resolvido', label: 'Resolvidos', count: resolvidos },
            ]}
          />
        </div>

        {loading ? (
          <div className="divide-y divide-border" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton variant="text" className="w-1/2" />
                  <Skeleton variant="text" className="w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={LifeBuoy}
            size="sm"
            className="m-5"
            title={filter === 'todos' ? 'Nenhum chamado aberto' : `Nenhum chamado ${TICKET_STATUS_LABELS[filter].toLowerCase()}`}
            description={filter === 'todos' ? 'Encontrou algum problema? Abra um chamado e a gente resolve.' : undefined}
            action={
              filter === 'todos' ? (
                <Button size="sm" iconLeft={Plus} onClick={() => setCreating(true)}>
                  Abrir chamado
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((ticket) => (
              <li key={ticket.id}>
                <TicketRow ticket={ticket} onClick={() => openTicket(ticket)} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <NewTicketModal open={creating} onClose={() => setCreating(false)} orders={orders} saving={saving} onSave={handleCreate} />
      <TicketDetailModal open={viewOpen} onClose={() => setViewOpen(false)} ticket={viewing} />
    </div>
  )
}
