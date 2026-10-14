'use client'

import { useEffect, useState } from 'react'
import { addDoc, collection, doc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore'
import { AlertCircle, CheckCircle2, Clock, MessageSquare, Plus } from 'lucide-react'
import { db } from '@/lib/firebase'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { NewTicketModal, type CustomerOption, type NewTicketData } from '@/components/tickets/NewTicketModal'
import { TicketDetailModal } from '@/components/tickets/TicketDetailModal'
import { TicketRow } from '@/components/tickets/TicketRow'
import { toDate } from '@/lib/dates'
import { STATUS_TONE_CLASSES, TICKET_STATUS_TONE } from '@/lib/status-styles'
import { TICKET_STATUS_LABELS, type Ticket, type TicketCategory, type TicketPriority, type TicketStatus } from '@/lib/tickets'
import { cn } from '@/lib/cn'

type Filter = TicketStatus | 'todos'

export default function AdminTicketsPage() {
  const { toast } = useToast()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [customers, setCustomers] = useState<CustomerOption[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState<Filter>('todos')
  const [creating, setCreating] = useState(false)
  const [viewing, setViewing] = useState<Ticket | null>(null)
  const [viewOpen, setViewOpen] = useState(false)

  useEffect(() => {
    async function fetchAll() {
      const [ticketsSnap, usersSnap] = await Promise.all([getDocs(collection(db, 'tickets')), getDocs(collection(db, 'users'))])

      const userMap = new Map(usersSnap.docs.map((d) => [d.id, d.data() as { name: string; email: string; role: string }]))

      const customerList: CustomerOption[] = usersSnap.docs
        .filter((d) => d.data().role === 'customer')
        .map((d) => ({ id: d.id, name: d.data().name as string, email: d.data().email as string }))

      const rows: Ticket[] = ticketsSnap.docs.map((d) => {
        const data = d.data()
        const user = userMap.get(data.userId) ?? { name: 'Desconhecido', email: '' }
        return {
          id: d.id,
          userId: data.userId,
          userName: user.name,
          userEmail: user.email,
          subject: data.subject,
          description: data.description ?? '',
          category: (data.category as TicketCategory) ?? 'outro',
          status: data.status as TicketStatus,
          priority: data.priority as TicketPriority,
          orderId: data.orderId ?? null,
          orderName: null,
          date: toDate(data.createdAt),
          messageCount: data.messageCount ?? 0,
        }
      })

      rows.sort((a, b) => b.date.getTime() - a.date.getTime())
      setTickets(rows)
      setCustomers(customerList)
    }

    fetchAll().finally(() => setLoading(false))
  }, [])

  async function handleCreate(data: NewTicketData) {
    const userId = data.userId
    const priority = data.priority ?? 'media'
    if (!userId) return
    setSaving(true)
    try {
      const ref = await addDoc(collection(db, 'tickets'), {
        userId,
        subject: data.subject,
        status: 'aberto' as TicketStatus,
        priority,
        orderId: data.orderId || null,
        createdAt: serverTimestamp(),
        messageCount: 0,
      })

      const customer = customers.find((c) => c.id === userId)!
      setTickets((prev) => [
        {
          id: ref.id,
          userId,
          userName: customer.name,
          userEmail: customer.email,
          subject: data.subject,
          description: '',
          category: 'outro',
          status: 'aberto',
          priority,
          orderId: data.orderId || null,
          orderName: null,
          date: new Date(),
          messageCount: 0,
        },
        ...prev,
      ])
      setCreating(false)
      toast({ tone: 'success', title: 'Ticket criado', description: customer.name })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível criar o ticket' })
    } finally {
      setSaving(false)
    }
  }

  async function handleUpdateStatus(id: string, status: TicketStatus) {
    setSaving(true)
    try {
      await updateDoc(doc(db, 'tickets', id), { status })
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
      setViewing((prev) => (prev?.id === id ? { ...prev, status } : prev))
      toast({ tone: 'success', title: `Ticket ${TICKET_STATUS_LABELS[status].toLowerCase()}` })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível atualizar o status' })
    } finally {
      setSaving(false)
    }
  }

  function openTicket(t: Ticket) {
    setViewing(t)
    setViewOpen(true)
  }

  const abertos = tickets.filter((t) => t.status === 'aberto').length
  const emAndamento = tickets.filter((t) => t.status === 'em_andamento').length
  const resolvidos = tickets.filter((t) => t.status === 'resolvido').length
  const filtered = filter === 'todos' ? tickets : tickets.filter((t) => t.status === filter)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Tickets"
        description="Central de suporte e comunicação com clientes."
        actions={
          <Button iconLeft={Plus} onClick={() => setCreating(true)}>
            Novo ticket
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
            {Array.from({ length: 4 }).map((_, i) => (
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
          <EmptyState icon={MessageSquare} size="sm" className="m-5" title="Nenhum ticket encontrado" />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((t) => (
              <li key={t.id}>
                <TicketRow ticket={t} showCustomer onClick={() => openTicket(t)} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <NewTicketModal mode="admin" open={creating} onClose={() => setCreating(false)} customers={customers} saving={saving} onSave={handleCreate} />
      <TicketDetailModal
        open={viewOpen}
        onClose={() => setViewOpen(false)}
        ticket={viewing}
        showCustomer
        actions={
          viewing && (
            <div className="mr-auto flex flex-wrap items-center gap-1.5" role="group" aria-label="Atualizar status">
              {(Object.entries(TICKET_STATUS_LABELS) as [TicketStatus, string][]).map(([key, label]) => {
                const active = viewing.status === key
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={active || saving}
                    aria-pressed={active}
                    onClick={() => handleUpdateStatus(viewing.id, key)}
                    className={cn(
                      'press rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed',
                      active ? STATUS_TONE_CLASSES[TICKET_STATUS_TONE[key]] : 'border-border bg-elevated text-muted hover:border-border-strong hover:text-foreground disabled:opacity-40'
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          )
        }
      />
    </div>
  )
}
