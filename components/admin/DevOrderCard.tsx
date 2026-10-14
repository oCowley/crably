'use client'

import { useState } from 'react'
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { Check, ChevronDown, Clock, ExternalLink, Globe, Save, Zap } from 'lucide-react'
import { db } from '@/lib/firebase'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { IconTile } from '@/components/ui/IconTile'
import { Input } from '@/components/ui/Input'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Sticker } from '@/components/ui/Sticker'
import { useToast } from '@/components/ui/Toast'
import { DevProgress } from '@/components/projects/DevProgress'
import { addBusinessDays, formatDate } from '@/lib/dates'
import { cn } from '@/lib/cn'
import type { DashboardOrder, ProjectStage } from '@/types'

const ADVANCE: Partial<Record<ProjectStage, { label: string; next: ProjectStage }>> = {
  em_desenvolvimento: { label: 'Enviar para revisão', next: 'em_revisao' },
  em_revisao: { label: 'Aguardar domínio', next: 'aguardando_dominio' },
  aguardando_dominio: { label: 'Marcar como entregue', next: 'entregue' },
}

interface Props {
  order: DashboardOrder
  onRefresh: () => void
}

/** Card do dev: progresso clicável, URL de preview, briefing e avanço de etapa. */
export function DevOrderCard({ order, onRefresh }: Props) {
  const { toast } = useToast()
  const [briefingOpen, setBriefingOpen] = useState(false)
  const [deployInput, setDeployInput] = useState(order.deployUrl ?? '')
  const [savingDeploy, setSavingDeploy] = useState(false)
  const [savingStep, setSavingStep] = useState<number | null>(null)
  const [advancing, setAdvancing] = useState(false)

  const devProgress = order.devProgress ?? 0
  const startDate = order.developmentStartedAt ?? null
  const totalDays = order.prazo === '7dias' ? 7 : 14
  const deadline = startDate ? addBusinessDays(startDate, totalDays) : null
  const daysLeft = deadline ? Math.ceil((deadline.getTime() - Date.now()) / 86_400_000) : null
  const advance = ADVANCE[order.projectStage]
  const showDomain = order.projectStage === 'aguardando_dominio' || order.projectStage === 'entregue'
  const deployHref = deployInput ? (deployInput.startsWith('http') ? deployInput : `https://${deployInput}`) : null

  async function handleStepClick(stepIndex: number) {
    const newProgress = devProgress === stepIndex + 1 ? stepIndex : stepIndex + 1
    setSavingStep(stepIndex)
    try {
      await updateDoc(doc(db, 'orders', order.id), { devProgress: newProgress, updatedAt: serverTimestamp() })
      onRefresh()
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível salvar o progresso' })
    } finally {
      setSavingStep(null)
    }
  }

  async function handleSaveDeploy() {
    setSavingDeploy(true)
    try {
      await updateDoc(doc(db, 'orders', order.id), { deployUrl: deployInput.trim() || null, updatedAt: serverTimestamp() })
      onRefresh()
      toast({ tone: 'success', title: 'Preview salvo', description: 'O cliente já vê o link no painel.' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível salvar a URL' })
    } finally {
      setSavingDeploy(false)
    }
  }

  async function handleAdvance() {
    if (!advance) return
    setAdvancing(true)
    try {
      await updateDoc(doc(db, 'orders', order.id), { projectStage: advance.next, updatedAt: serverTimestamp() })
      onRefresh()
      toast({ tone: 'success', title: 'Etapa avançada' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível avançar a etapa' })
    } finally {
      setAdvancing(false)
    }
  }

  return (
    <Card as="article" padding="none" className="space-y-5 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-1.5">
            <Badge tone="neutral" size="sm" mono>
              {order.productType || order.productName}
            </Badge>
            {order.prazo === '7dias' && (
              <Sticker tone="brand" size="sm" icon={Zap}>
                Express
              </Sticker>
            )}
          </div>
          <h3 className="truncate font-display text-base font-bold text-foreground">{order.projectName}</h3>
          <p className="type-small mt-0.5 text-muted">Pedido em {formatDate(order.createdAt)}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <StatusBadge stage={order.projectStage} revisionPaid={order.revisionPaid} size="sm" />
          {daysLeft !== null &&
            (daysLeft < 0 ? (
              <Sticker tone="danger" size="sm" icon={Clock}>
                {Math.abs(daysLeft)}d atrasado
              </Sticker>
            ) : daysLeft <= 3 ? (
              <Sticker tone="sun" size="sm" icon={Clock}>
                {daysLeft === 0 ? 'Entrega hoje' : `${daysLeft}d úteis`}
              </Sticker>
            ) : (
              <span className="flex items-center gap-1 type-small text-muted">
                <Clock size={11} aria-hidden="true" />
                {daysLeft}d úteis
              </span>
            ))}
        </div>
      </div>

      <div>
        <p className="type-label mb-2 text-muted">Progresso</p>
        <DevProgress progress={devProgress} interactive onStepClick={handleStepClick} busyIndex={savingStep} />
      </div>

      <Field label="URL de preview" hint="Aparece para o cliente na etapa de desenvolvimento.">
        <div className="flex gap-2">
          <Input value={deployInput} onChange={(e) => setDeployInput(e.target.value)} placeholder="https://preview.vercel.app" mono size="sm" wrapperClassName="min-w-0 flex-1" />
          <Button size="sm" variant="secondary" onClick={handleSaveDeploy} loading={savingDeploy} iconLeft={Save} className="shrink-0">
            Salvar
          </Button>
          {deployHref && (
            <Button size="icon" variant="secondary" href={deployHref} external aria-label="Abrir preview" className="shrink-0 text-cobalt">
              <ExternalLink size={14} />
            </Button>
          )}
        </div>
      </Field>

      <div className="overflow-hidden rounded-xl border border-border">
        <button
          type="button"
          onClick={() => setBriefingOpen((o) => !o)}
          aria-expanded={briefingOpen}
          className="press flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-secondary transition-colors hover:bg-elevated hover:text-foreground"
        >
          Briefing do cliente
          <ChevronDown size={13} className={cn('transition-transform motion-snappy', briefingOpen && 'rotate-180')} aria-hidden="true" />
        </button>
        <div className={cn('grid transition-[grid-template-rows] motion-smooth', briefingOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
          <div className="min-h-0 overflow-hidden">
            <div className="space-y-3 border-t border-border px-3.5 pb-3.5 pt-3">
              <p className="type-body-sm whitespace-pre-wrap text-secondary">{order.briefing || 'Sem briefing.'}</p>
              {order.briefingNotes && (
                <div>
                  <p className="type-label mb-1 text-muted">Notas adicionais</p>
                  <p className="type-body-sm whitespace-pre-wrap text-secondary">{order.briefingNotes}</p>
                </div>
              )}
              {order.references && order.references.length > 0 && (
                <div>
                  <p className="type-label mb-1 text-muted">Referências</p>
                  <ul className="space-y-1">
                    {order.references.map((ref) => (
                      <li key={ref}>
                        <a href={ref.startsWith('http') ? ref : `https://${ref}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 truncate text-xs text-cobalt hover:underline">
                          <ExternalLink size={10} aria-hidden="true" />
                          {ref}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDomain && order.domainName && (
        <div className="flex items-center gap-3 rounded-2xl border border-cobalt/25 bg-cobalt/10 p-4">
          <IconTile icon={Globe} tone="cobalt" size="sm" />
          <div className="min-w-0 flex-1">
            <p className="type-label text-cobalt">Domínio do cliente</p>
            <p className="mt-0.5 truncate font-mono text-sm text-foreground">{order.domainName}</p>
          </div>
        </div>
      )}

      {advance && (
        <Button className="w-full" onClick={handleAdvance} loading={advancing} iconLeft={Check}>
          {advance.label}
        </Button>
      )}
    </Card>
  )
}

export default DevOrderCard
