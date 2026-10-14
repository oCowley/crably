'use client'

import { useState } from 'react'
import { ArrowRight, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import type { DashboardOrder } from '@/types'

export default function BriefingStage({ order }: { order: DashboardOrder; active: boolean; done: boolean }) {
  const [notes, setNotes] = useState('')
  const [refs, setRefs] = useState<string[]>([''])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function addRef() {
    if (refs.length >= 5) return
    setRefs([...refs, ''])
  }
  function updateRef(i: number, value: string) {
    setRefs(refs.map((r, idx) => (idx === i ? value : r)))
  }
  function removeRef(i: number) {
    setRefs(refs.filter((_, idx) => idx !== i))
  }

  async function handleSubmit() {
    setSaving(true)
    setError('')
    try {
      const res = await fetch(`/api/projetos/${order.id}/briefing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, references: refs }),
      })
      if (!res.ok) throw new Error('Erro ao salvar briefing')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="type-body-sm text-secondary">
        Antes de começar, queremos entender melhor seu projeto. O briefing preenchido na compra já foi recebido. Use este espaço para detalhes extras e referências visuais.
      </p>

      {order.briefing && (
        <div className="rounded-xl border border-border bg-elevated p-4">
          <p className="type-label mb-1.5 text-muted">Briefing enviado na compra</p>
          <p className="type-body-sm text-secondary">{order.briefing}</p>
        </div>
      )}

      <Field label="Observações adicionais (opcional)">
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Ex.: preferimos tons terrosos, queremos destacar o produto X na home." />
      </Field>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Referências visuais ({refs.length}/5)</span>
          {refs.length < 5 && (
            <Button variant="ghost" size="sm" iconLeft={Plus} onClick={addRef}>
              Adicionar
            </Button>
          )}
        </div>
        {refs.map((ref, i) => (
          <div key={i} className="flex items-center gap-2">
            <Input type="url" value={ref} onChange={(e) => updateRef(i, e.target.value)} placeholder="https://exemplo.com/referencia" aria-label={`Referência ${i + 1}`} />
            {refs.length > 1 && (
              <Button variant="ghost" size="icon" onClick={() => removeRef(i)} aria-label="Remover referência" className="text-muted hover:text-danger">
                <Trash2 size={15} />
              </Button>
            )}
          </div>
        ))}
      </div>

      {error && (
        <p className="type-small text-danger" role="alert">
          {error}
        </p>
      )}

      <Button onClick={handleSubmit} loading={saving} iconRight={ArrowRight}>
        Confirmar briefing e avançar
      </Button>
    </div>
  )
}
