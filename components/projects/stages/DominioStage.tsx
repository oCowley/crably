'use client'

import { useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { IconTile } from '@/components/ui/IconTile'
import { Input } from '@/components/ui/Input'
import { cn } from '@/lib/cn'
import type { DashboardOrder } from '@/types'
import { DnsRecordsTable } from '../DnsRecordsTable'

const DNS_RECORDS = [
  { type: 'A', name: '@', value: '76.76.21.21', ttl: 'Auto' },
  { type: 'CNAME', name: 'www', value: 'cname.vercel-dns.com', ttl: 'Auto' },
]

const TUTORIAL = [
  'Acesse o painel da sua registradora (onde você comprou o domínio).',
  'Procure por "DNS", "Zona DNS" ou "Gerenciar DNS".',
  'Adicione os dois registros acima exatamente como mostrado.',
  'Salve as alterações. A propagação pode levar até 48h.',
]

export default function DominioStage({ order }: { order: DashboardOrder; active: boolean; done: boolean }) {
  const [domainName, setDomainName] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [tutorialOpen, setTutorial] = useState(false)

  /* Corrige o formulário inalcançável: antes `aguardando_dominio` (a única etapa
     em que este componente renderiza) já contava como confirmado. */
  const isConfirmed = saved || Boolean(order.domainName) || order.projectStage === 'entregue'

  async function handleSubmit() {
    if (!domainName.trim() || !confirmed) return
    setSaving(true)
    try {
      const res = await fetch(`/api/projetos/${order.id}/domain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domainName: domainName.trim() }),
      })
      if (res.ok) setSaved(true)
    } catch {
      /* erro de rede: o usuário pode tentar de novo */
    } finally {
      setSaving(false)
    }
  }

  if (isConfirmed) {
    const name = order.domainName ?? domainName
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-cobalt/25 bg-cobalt/10 p-4">
        <IconTile icon={Globe} tone="cobalt" size="sm" />
        <div>
          <p className="text-sm font-semibold text-foreground">Domínio recebido</p>
          {name && <p className="mt-0.5 font-mono text-sm text-cobalt">{name}</p>}
          <p className="type-small mt-1 text-secondary">Nossa equipe vai conectar seu domínio ao site em breve.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="type-body-sm text-secondary">
        Para conectar seu domínio ao site, adicione dois registros DNS no painel da sua registradora (onde você comprou o domínio).
      </p>

      <Field label="Seu domínio">
        <Input type="text" value={domainName} onChange={(e) => setDomainName(e.target.value)} placeholder="meusite.com.br" mono />
      </Field>

      <div className="space-y-1.5">
        <p className="text-sm font-medium text-foreground">Registros DNS para adicionar</p>
        <DnsRecordsTable records={DNS_RECORDS} />
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <button
          type="button"
          onClick={() => setTutorial((o) => !o)}
          aria-expanded={tutorialOpen}
          className="press flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-secondary transition-colors hover:bg-elevated hover:text-foreground"
        >
          Como fazer isso?
          <ChevronDown size={13} className={cn('transition-transform motion-snappy', tutorialOpen && 'rotate-180')} aria-hidden="true" />
        </button>
        <div className={cn('grid transition-[grid-template-rows] motion-smooth', tutorialOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
          <div className="min-h-0 overflow-hidden">
            <ol className="space-y-2.5 border-t border-border px-3.5 pb-4 pt-3">
              {TUTORIAL.map((step, i) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[10px] font-bold text-brand-ink">{i + 1}</span>
                  <p className="type-small text-secondary">{step}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <label className="group flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="sr-only" />
        <span
          className={cn(
            'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
            confirmed ? 'border-brand bg-brand' : 'border-border-strong bg-elevated group-hover:border-brand/40'
          )}
          aria-hidden="true"
        >
          {confirmed && <Check size={10} className="text-on-brand" strokeWidth={3} />}
        </span>
        <span className="type-small text-secondary">Já adicionei os registros DNS na minha registradora</span>
      </label>

      <Button onClick={handleSubmit} disabled={!domainName.trim() || !confirmed} loading={saving} iconLeft={Globe}>
        Confirmar domínio
      </Button>
    </div>
  )
}
