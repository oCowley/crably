'use client'

import { useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Sheet } from '@/components/ui/Sheet'
import { Textarea } from '@/components/ui/Textarea'
import { formatBRL } from '@/lib/money'
import { PAYMENT_STATUS_LABELS, PROJECT_STAGE_LABELS, PROJECT_STATUS_LABELS, type PaymentStatus, type ProjectStage, type ProjectStatus } from '@/types'
import type { AdminOrderRow, DevOption } from './types'

export type OrderSavePayload = {
  id: string
  payment: PaymentStatus
  status: ProjectStatus
  devId: string | null
  notes: string
  deployUrl: string
  projectStage: ProjectStage
}

interface Props {
  open: boolean
  onClose: () => void
  order: AdminOrderRow | null
  devs: DevOption[]
  saving: boolean
  onSave: (data: OrderSavePayload) => void
}

function EditForm({ order, devs, saving, onSave }: { order: AdminOrderRow; devs: DevOption[]; saving: boolean; onSave: Props['onSave'] }) {
  const [payment, setPayment] = useState<PaymentStatus>(order.payment)
  const [status, setStatus] = useState<ProjectStatus>(order.status)
  const [devId, setDevId] = useState(order.assignedDevId ?? '')
  const [notes, setNotes] = useState(order.adminNotes)
  const [deployUrl, setDeployUrl] = useState(order.deployUrl ?? '')
  const [projectStage, setProjectStage] = useState<ProjectStage>(order.projectStage ?? 'briefing')

  const unpaid = payment === 'pending' || payment === 'failed'
  /* Sem pagamento os dois ficam em "aguardando pagamento"; pago, essa opção deixa de existir. */
  const statusValue = unpaid ? 'pending_payment' : status === 'pending_payment' ? 'queued' : status
  const stageValue = unpaid ? 'pending_payment' : projectStage === 'pending_payment' ? 'briefing' : projectStage
  const available = ([key]: [string, string]) => (key === 'pending_payment') === unpaid

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSave({ id: order.id, payment, status: statusValue, devId: devId || null, notes, deployUrl, projectStage: stageValue })
  }

  return (
    <form id="order-edit-form" onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-3.5">
        <Avatar name={order.customer} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{order.customer}</p>
          <p className="truncate type-small text-muted">
            {order.product}, {formatBRL(order.price)}
          </p>
        </div>
      </div>

      <Field label="Pagamento" hint="Vem do Asaas sozinho. Mude só se o pagamento ou o reembolso aconteceu por fora.">
        <Select value={payment} onChange={(e) => setPayment(e.target.value as PaymentStatus)} disabled={saving}>
          {(Object.entries(PAYMENT_STATUS_LABELS) as [PaymentStatus, string][]).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Status interno">
        <Select value={statusValue} onChange={(e) => setStatus(e.target.value as ProjectStatus)} disabled={saving || unpaid}>
          {(Object.entries(PROJECT_STATUS_LABELS) as [ProjectStatus, string][]).filter(available).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Dev responsável">
        <Select value={devId} onChange={(e) => setDevId(e.target.value)} disabled={saving}>
          <option value="">Sem dev atribuído</option>
          {devs.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Etapa do projeto" hint={unpaid ? 'As etapas abrem quando o pagamento entrar.' : 'É o que o cliente vê no painel dele.'}>
        <Select value={stageValue} onChange={(e) => setProjectStage(e.target.value as ProjectStage)} disabled={saving || unpaid}>
          {(Object.entries(PROJECT_STAGE_LABELS) as [ProjectStage, string][]).filter(available).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="URL de preview (deploy)">
        <Input type="url" value={deployUrl} onChange={(e) => setDeployUrl(e.target.value)} placeholder="https://projeto-preview.vercel.app" mono disabled={saving} />
      </Field>

      <Field label="Observações internas">
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={4} placeholder="Notas que só a equipe vê." disabled={saving} />
      </Field>
    </form>
  )
}

/** Edição do pedido em sheet lateral (bottom no celular). */
export function OrderEditSheet({ open, onClose, order, devs, saving, onSave }: Props) {
  return (
    <Sheet
      open={open && Boolean(order)}
      onClose={onClose}
      side="responsive"
      size="md"
      dismissible={!saving}
      title="Editar pedido"
      description={order ? <span className="font-mono">{order.id}</span> : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="order-edit-form" loading={saving} iconLeft={Save}>
            Salvar alterações
          </Button>
        </>
      }
    >
      {order && <EditForm key={order.id} order={order} devs={devs} saving={saving} onSave={onSave} />}
    </Sheet>
  )
}

export default OrderEditSheet
