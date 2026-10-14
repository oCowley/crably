import { Calendar, FileText, Globe, Link2, RefreshCw, Video } from 'lucide-react'
import { DEV_STEPS } from '@/lib/dev-steps'
import type { DashboardOrder } from '@/types'

type StageKey = 'briefing' | 'agendamento' | 'desenvolvimento' | 'revisao' | 'dominio' | 'entrega'

interface Props {
  stageKey: StageKey
  order: DashboardOrder
}

function Row({ icon: Icon, label, value }: { icon: typeof Calendar; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 text-sm">
      <Icon size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
      <span className="text-muted">{label}:</span>
      <span className="min-w-0 break-words text-foreground">{value}</span>
    </div>
  )
}

/** Resumo somente leitura de uma etapa concluída (derivado do pedido, sem fetch). */
export function StageSummary({ stageKey, order }: Props) {
  switch (stageKey) {
    case 'briefing':
      return (
        <div className="space-y-2">
          <Row icon={FileText} label="Briefing" value={order.briefing ? `${order.briefing.slice(0, 140)}${order.briefing.length > 140 ? '…' : ''}` : 'Enviado na compra'} />
          {order.briefingNotes && <Row icon={FileText} label="Observações" value={order.briefingNotes} />}
          {order.references && order.references.length > 0 && <Row icon={Link2} label="Referências" value={`${order.references.length} link(s)`} />}
        </div>
      )
    case 'agendamento':
      return (
        <div className="space-y-2">
          {order.meetDate && <Row icon={Calendar} label="Meet" value={order.meetDate} />}
          {order.meetLink ? <Row icon={Video} label="Link" value={order.meetLink} /> : <Row icon={Video} label="Status" value="Reunião realizada" />}
        </div>
      )
    case 'desenvolvimento':
      return (
        <div className="space-y-2">
          <Row icon={RefreshCw} label="Sub-etapas" value={`${Math.min(order.devProgress, DEV_STEPS.length)} de ${DEV_STEPS.length} concluídas`} />
          {order.deployUrl && <Row icon={Globe} label="Preview" value={order.deployUrl} />}
        </div>
      )
    case 'revisao':
      return <Row icon={RefreshCw} label="Revisão" value={order.revisionPaid ? 'Contratada e aplicada' : 'Etapa pulada'} />
    case 'dominio':
      return <Row icon={Globe} label="Domínio" value={order.domainName ? <span className="font-mono">{order.domainName}</span> : 'Informado à equipe'} />
    case 'entrega':
      return <Row icon={Globe} label="Site" value={order.deliveryUrl ?? 'Entregue'} />
  }
}

export default StageSummary
