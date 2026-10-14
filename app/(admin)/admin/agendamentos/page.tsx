'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc } from 'firebase/firestore'
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Plus } from 'lucide-react'
import { db } from '@/lib/firebase'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Select } from '@/components/ui/Select'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sticker } from '@/components/ui/Sticker'
import { useToast } from '@/components/ui/Toast'
import { SLOT_LABEL, SlotCard, type SlotWithMeta } from '@/components/admin/SlotCard'
import { SLOT_TONE, STATUS_FILL_CLASSES, type SlotState } from '@/lib/status-styles'
import { cn } from '@/lib/cn'

const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']

function toYMD(date: Date) {
  return date.toISOString().slice(0, 10)
}

function formatDayLabel(ymd: string) {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
}

async function loadSlots(): Promise<SlotWithMeta[]> {
  const snap = await getDocs(collection(db, 'meetSlots'))
  const rows: SlotWithMeta[] = snap.docs.map((d) => ({
    id: d.id,
    date: d.data().date as string,
    hour: d.data().hour as string,
    available: d.data().available as boolean,
    orderId: d.data().orderId as string | undefined,
    meetLink: d.data().meetLink as string | undefined,
    concluded: d.data().concluded as boolean | undefined,
  }))
  rows.sort((a, b) => `${a.date}${a.hour}`.localeCompare(`${b.date}${b.hour}`))
  return rows
}

export default function AgendamentosPage() {
  const { toast } = useToast()
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const [selectedDay, setSelectedDay] = useState<string | null>(toYMD(today))
  const [slots, setSlots] = useState<SlotWithMeta[]>([])
  const [loading, setLoading] = useState(true)
  const [newHour, setNewHour] = useState('09:00')
  const [creating, setCreating] = useState(false)
  const [meetLinks, setMeetLinks] = useState<Record<string, string>>({})
  const [confirming, setConfirming] = useState<string | null>(null)
  const [concluding, setConcluding] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    loadSlots()
      .then((rows) => {
        if (alive) setSlots(rows)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  async function refresh() {
    setSlots(await loadSlots())
  }

  function prevMonth() {
    if (month === 0) {
      setMonth(11)
      setYear((y) => y - 1)
    } else setMonth((m) => m - 1)
  }
  function nextMonth() {
    if (month === 11) {
      setMonth(0)
      setYear((y) => y + 1)
    } else setMonth((m) => m + 1)
  }

  function calendarDays(): (string | null)[] {
    const first = new Date(year, month, 1).getDay()
    const total = new Date(year, month + 1, 0).getDate()
    const days: (string | null)[] = Array(first).fill(null)
    for (let d = 1; d <= total; d++) days.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`)
    return days
  }

  const slotsForDay = (ymd: string) => slots.filter((s) => s.date === ymd)

  /** Estado mais urgente do dia para o ponto do calendário. */
  function dayState(daySlots: SlotWithMeta[]): SlotState | null {
    if (daySlots.some((s) => s.orderId && !s.meetLink)) return 'aguardando_link'
    if (daySlots.some((s) => s.meetLink && !s.concluded)) return 'confirmado'
    if (daySlots.some((s) => s.concluded)) return 'concluido'
    if (daySlots.some((s) => s.available)) return 'livre'
    return null
  }

  async function handleCreateSlot(e: FormEvent) {
    e.preventDefault()
    if (!selectedDay || !newHour) return
    setCreating(true)
    try {
      await addDoc(collection(db, 'meetSlots'), { date: selectedDay, hour: newHour, available: true, createdAt: serverTimestamp() })
      await refresh()
      toast({ tone: 'success', title: 'Horário adicionado', description: `${formatDayLabel(selectedDay)}, ${newHour}` })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível adicionar o horário' })
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete(id: string) {
    await deleteDoc(doc(db, 'meetSlots', id))
    setSlots((prev) => prev.filter((s) => s.id !== id))
  }

  async function handleConfirmMeet(slot: SlotWithMeta) {
    const link = meetLinks[slot.id]
    if (!link || !slot.orderId) return
    setConfirming(slot.id)
    const finalLink = link.startsWith('http') ? link : `https://${link}`
    try {
      await Promise.all([
        updateDoc(doc(db, 'meetSlots', slot.id), { meetLink: finalLink, updatedAt: serverTimestamp() }),
        updateDoc(doc(db, 'orders', slot.orderId), {
          meetLink: finalLink,
          meetDate: `${slot.date} ${slot.hour}`,
          projectStage: 'meet_confirmado',
          updatedAt: serverTimestamp(),
        }),
      ])
      await refresh()
      toast({ tone: 'success', title: 'Meet confirmado', description: 'O cliente já vê o link no painel.' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível confirmar o meet' })
    } finally {
      setConfirming(null)
    }
  }

  async function handleConcludeMeet(slot: SlotWithMeta) {
    if (!slot.orderId) return
    setConcluding(slot.id)
    try {
      await Promise.all([
        updateDoc(doc(db, 'meetSlots', slot.id), { concluded: true, updatedAt: serverTimestamp() }),
        updateDoc(doc(db, 'orders', slot.orderId), {
          projectStage: 'em_desenvolvimento',
          developmentStartedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
      ])
      await refresh()
      toast({ tone: 'success', title: 'Meet concluído', description: 'O projeto entrou em desenvolvimento.' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível concluir o meet' })
    } finally {
      setConcluding(null)
    }
  }

  const days = calendarDays()
  const daySlots = selectedDay ? slotsForDay(selectedDay) : []
  const todayYMD = toYMD(today)
  const monthSlots = slots.filter((s) => s.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`))
  const monthBooked = monthSlots.filter((s) => s.orderId).length
  const monthFree = monthSlots.filter((s) => !s.orderId).length

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Agenda"
        title="Agendamentos"
        meta={
          !loading && (
            <>
              <Sticker tone="surface" size="sm" icon={CalendarDays}>
                {monthSlots.length} em {MONTHS[month]}
              </Sticker>
              {monthBooked > 0 && (
                <Sticker tone="cobalt" size="sm">
                  {monthBooked} {monthBooked === 1 ? 'agendado' : 'agendados'}
                </Sticker>
              )}
              {monthFree > 0 && (
                <Sticker tone="surface" size="sm">
                  {monthFree} {monthFree === 1 ? 'livre' : 'livres'}
                </Sticker>
              )}
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_380px]">
        {/* ── calendário ── */}
        <Card padding="none" className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={prevMonth} aria-label="Mês anterior">
              <ChevronLeft size={16} />
            </Button>
            <h2 className="font-display text-base font-bold text-foreground" aria-live="polite">
              {MONTHS[month]} {year}
            </h2>
            <Button variant="ghost" size="icon" onClick={nextMonth} aria-label="Próximo mês">
              <ChevronRight size={16} />
            </Button>
          </div>

          <div className="mb-2 grid grid-cols-7" aria-hidden="true">
            {WEEKDAYS.map((w) => (
              <div key={w} className="type-label py-1 text-center text-muted">
                {w}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label="Dias do mês">
            {days.map((ymd, i) => {
              if (!ymd) return <div key={`empty-${i}`} aria-hidden="true" />
              const ds = slotsForDay(ymd)
              const state = dayState(ds)
              const isToday = ymd === todayYMD
              const isSelected = ymd === selectedDay
              const isPast = ymd < todayYMD
              return (
                <button
                  key={ymd}
                  type="button"
                  onClick={() => setSelectedDay(ymd)}
                  aria-pressed={isSelected}
                  aria-label={`${formatDayLabel(ymd)}${ds.length ? `, ${ds.length} ${ds.length === 1 ? 'horário' : 'horários'}` : ''}`}
                  className={cn(
                    'press relative flex flex-col items-center justify-center gap-1 rounded-xl py-2.5 text-sm font-semibold transition-colors',
                    isSelected
                      ? 'bg-brand text-on-brand shadow-glow-xs'
                      : isToday
                        ? 'bg-brand/10 text-foreground ring-1 ring-brand/50'
                        : isPast
                          ? 'text-muted hover:bg-elevated hover:text-secondary'
                          : 'text-secondary hover:bg-elevated hover:text-foreground'
                  )}
                >
                  {ymd.slice(8)}
                  <span className={cn('h-1.5 w-1.5 rounded-full', state ? (isSelected ? 'bg-on-brand/80' : STATUS_FILL_CLASSES[SLOT_TONE[state]]) : 'bg-transparent')} aria-hidden="true" />
                </button>
              )
            })}
          </div>

          <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4" aria-label="Legenda">
            {(Object.keys(SLOT_LABEL) as SlotState[]).map((state) => (
              <li key={state} className="flex items-center gap-1.5">
                <span className={cn('h-1.5 w-1.5 rounded-full', STATUS_FILL_CLASSES[SLOT_TONE[state]])} aria-hidden="true" />
                <span className="type-small text-muted">{SLOT_LABEL[state]}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* ── painel do dia ── */}
        <Card padding="none" className="flex flex-col overflow-hidden">
          {selectedDay ? (
            <>
              <div className="border-b border-border px-5 py-4">
                <p className="type-label text-muted">Horários do dia</p>
                <p className="mt-1 text-sm font-bold capitalize text-foreground">{formatDayLabel(selectedDay)}</p>
              </div>

              <form onSubmit={handleCreateSlot} className="flex gap-2 border-b border-border px-5 py-3.5">
                <Select value={newHour} onChange={(e) => setNewHour(e.target.value)} size="sm" aria-label="Horário" wrapperClassName="min-w-0 flex-1">
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      {h}
                    </option>
                  ))}
                </Select>
                <Button type="submit" size="sm" loading={creating} iconLeft={Plus} className="shrink-0">
                  Adicionar
                </Button>
              </form>

              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {loading ? (
                  <div className="space-y-3" aria-busy="true">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-20 rounded-2xl" />
                    ))}
                  </div>
                ) : daySlots.length === 0 ? (
                  <EmptyState icon={Clock} size="sm" title="Nenhum horário neste dia" description="Use o formulário acima para adicionar." />
                ) : (
                  daySlots.map((slot) => (
                    <SlotCard
                      key={slot.id}
                      slot={slot}
                      link={meetLinks[slot.id] ?? ''}
                      confirming={confirming === slot.id}
                      concluding={concluding === slot.id}
                      onDelete={handleDelete}
                      onLinkChange={(id, val) => setMeetLinks((prev) => ({ ...prev, [id]: val }))}
                      onConfirm={handleConfirmMeet}
                      onConclude={handleConcludeMeet}
                    />
                  ))
                )}
              </div>
            </>
          ) : (
            <EmptyState icon={CalendarDays} size="sm" className="m-5" title="Selecione um dia no calendário" />
          )}
        </Card>
      </div>
    </div>
  )
}
