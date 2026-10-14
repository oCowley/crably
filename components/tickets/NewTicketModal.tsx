'use client'

import { useState, type FormEvent } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { CATEGORY_LABELS, PRIORITY_LABELS, type TicketCategory, type TicketPriority } from '@/lib/tickets'

export interface OrderOption {
  id: string
  name: string
}

export interface NewTicketData {
  subject: string
  description: string
  category: TicketCategory
  orderId: string
  /** Só no modo admin. */
  priority?: TicketPriority
}

interface Props {
  open: boolean
  onClose: () => void
  orders: OrderOption[]
  saving: boolean
  onSave: (data: NewTicketData) => void
  /** customer: cliente abre para si. admin: equipe registra em nome de alguém (com prioridade). */
  mode?: 'customer' | 'admin'
}

function TicketForm({ orders, saving, onSave, mode }: Pick<Props, 'orders' | 'saving' | 'onSave' | 'mode'>) {
  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<TicketCategory>('duvida')
  const [orderId, setOrderId] = useState('')
  const [priority, setPriority] = useState<TicketPriority>('media')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!subject.trim() || !description.trim()) return
    const data: NewTicketData = { subject: subject.trim(), description: description.trim(), category, orderId }
    if (mode === 'admin') data.priority = priority
    onSave(data)
  }

  return (
    <form id="ticket-form" onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className={mode === 'admin' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : undefined}>
        <Field label="Categoria" required>
          <Select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)} disabled={saving}>
            {(Object.entries(CATEGORY_LABELS) as [TicketCategory, string][]).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        {mode === 'admin' && (
          <Field label="Prioridade" required>
            <Select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} disabled={saving}>
              {(Object.entries(PRIORITY_LABELS) as [TicketPriority, string][]).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      <Field label="Assunto" required>
        <Input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Resuma o problema em uma frase" disabled={saving} />
      </Field>

      <Field label="Descrição" required>
        <Textarea
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="O que aconteceu, o que você esperava e o que aconteceu de diferente."
          disabled={saving}
        />
      </Field>

      {orders.length > 0 && (
        <Field label="Pedido relacionado" hint="Opcional">
          <Select value={orderId} onChange={(e) => setOrderId(e.target.value)} disabled={saving}>
            <option value="">Nenhum pedido específico</option>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </Select>
        </Field>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-elevated p-3">
        <MessageSquare size={13} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
        <p className="type-small leading-relaxed text-muted">Depois de abrir o chamado, nossa equipe analisa e responde pelo e-mail cadastrado em até 24h úteis.</p>
      </div>
    </form>
  )
}

export function NewTicketModal({ open, onClose, orders, saving, onSave, mode = 'customer' }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      dismissible={!saving}
      title="Abrir chamado"
      description="Nossa equipe responde em até 24h úteis"
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="ticket-form" loading={saving} iconRight={Send}>
            Abrir chamado
          </Button>
        </>
      }
    >
      <TicketForm orders={orders} saving={saving} onSave={onSave} mode={mode} />
    </Modal>
  )
}

export default NewTicketModal
