'use client'

import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { AlertCircle, Calendar, CheckCircle2, Clock, Video } from 'lucide-react'
import { db } from '@/lib/firebase'
import { authFetch } from '@/lib/api-client'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/IconTile'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sticker } from '@/components/ui/Sticker'
import { addBusinessDays, formatDateLong } from '@/lib/dates'
import { cn } from '@/lib/cn'
import type { DashboardOrder, MeetSlot } from '@/types'

export default function AgendamentoStage({ order }: { order: DashboardOrder; active: boolean; done: boolean }) {
  const isConfirmed = order.projectStage === 'meet_confirmado'
  /* Com horário já escolhido ou meet confirmado não há lista para buscar. */
  const skipFetch = isConfirmed || Boolean(order.meetSlotId)

  const [slots, setSlots] = useState<MeetSlot[]>([])
  const [loading, setLoading] = useState(!skipFetch)
  const [selected, setSelected] = useState<string | null>(null)
  const [booking, setBooking] = useState(false)
  const [booked, setBooked] = useState(false)
  const [bookError, setBookError] = useState<string | null>(null)

  useEffect(() => {
    if (skipFetch) return
    getDocs(query(collection(db, 'meetSlots'), where('available', '==', true)))
      .then((snap) => {
        const today = new Date()
        const cutoff = addBusinessDays(today, 7)
        const rows: MeetSlot[] = snap.docs
          .map((d) => ({ id: d.id, date: d.data().date as string, hour: d.data().hour as string, available: d.data().available as boolean }))
          .filter((s) => {
            const slotDate = new Date(s.date + 'T00:00:00')
            const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate())
            return slotDate >= todayMidnight && slotDate <= cutoff
          })
          .sort((a, b) => `${a.date}${a.hour}`.localeCompare(`${b.date}${b.hour}`))
        setSlots(rows)
      })
      .finally(() => setLoading(false))
  }, [skipFetch])

  async function handleBook() {
    if (!selected) return
    setBooking(true)
    setBookError(null)
    try {
      const res = await authFetch(`/api/projetos/${order.id}/slot`, {
        method: 'POST',
        body: JSON.stringify({ slotId: selected }),
      })
      if (res.ok) {
        setBooked(true)
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setBookError(data.error ?? 'Não foi possível reservar o horário. Tente novamente.')
        // Horário tomado por outro cliente: some da lista
        if (res.status === 409) {
          setSlots((list) => list.filter((s) => s.id !== selected))
          setSelected(null)
        }
      }
    } catch {
      setBookError('Erro de conexão. Verifique sua internet e tente novamente.')
    } finally {
      setBooking(false)
    }
  }

  if (order.meetSlotId && !isConfirmed) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-border bg-elevated p-4">
        <Sticker tone="sun" size="sm" icon={Clock}>
          Aguardando confirmação
        </Sticker>
        <p className="type-body-sm text-secondary">Horário selecionado. Nossa equipe confirma o meet e envia o link aqui.</p>
      </div>
    )
  }

  if (isConfirmed && order.meetLink) {
    const href = order.meetLink.startsWith('http') ? order.meetLink : `https://${order.meetLink}`
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-cobalt/25 bg-cobalt/10 p-4">
          <IconTile icon={Video} tone="cobalt" size="sm" />
          <div className="min-w-0 flex-[1_1_14rem]">
            <p className="text-sm font-semibold text-foreground">Meet confirmado</p>
            {order.meetDate && <p className="type-small text-secondary">{order.meetDate}</p>}
          </div>
          <Button size="sm" variant="secondary" href={href} external iconLeft={Video}>
            Entrar no Google Meet
          </Button>
        </div>
        <p className="type-small text-muted">Após o meet, o desenvolvimento do seu projeto começa automaticamente.</p>
      </div>
    )
  }

  if (booked) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-success/25 bg-success/10 p-4" role="status">
        <CheckCircle2 size={18} className="shrink-0 text-success" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-foreground">Horário reservado</p>
          <p className="type-small text-secondary">Aguardando confirmação da nossa equipe.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="type-body-sm text-secondary">
        Escolha um horário para uma conversa rápida com o desenvolvedor do seu projeto. Horário comercial, de segunda a sexta, das 8h às 17h.
      </p>

      {loading ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : slots.length === 0 ? (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-elevated p-4">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
          <p className="type-body-sm text-secondary">Nenhum horário disponível nos próximos 7 dias úteis. Nossa equipe entra em contato em breve.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Horários disponíveis">
            {slots.map((slot) => {
              const on = selected === slot.id
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => setSelected(slot.id)}
                  aria-pressed={on}
                  className={cn(
                    'press rounded-xl border p-3 text-left transition-colors',
                    on ? 'border-brand bg-brand/10 text-foreground' : 'border-border bg-surface text-secondary hover:border-border-strong hover:text-foreground'
                  )}
                >
                  <span className="mb-1 flex items-center gap-1.5 text-xs font-medium capitalize">
                    <Calendar size={11} aria-hidden="true" />
                    {formatDateLong(new Date(slot.date + 'T00:00:00'))}
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums">
                    <Clock size={11} aria-hidden="true" />
                    {slot.hour}
                  </span>
                </button>
              )
            })}
          </div>
          {bookError && (
            <p className="type-small text-danger" role="alert">
              {bookError}
            </p>
          )}
          <Button onClick={handleBook} disabled={!selected} loading={booking} iconLeft={CheckCircle2}>
            Confirmar horário
          </Button>
        </>
      )}
    </div>
  )
}
