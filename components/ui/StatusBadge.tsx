import type { LucideIcon } from 'lucide-react'
import { PROJECT_STAGE_LABELS, PROJECT_STATUS_LABELS, type ProjectStage, type ProjectStatus } from '@/types'
import { LEGACY_STATUS_TONE, PROJECT_STAGE_TONE, type StatusTone } from '@/lib/status-styles'
import { Badge } from './Badge'

interface BaseProps {
  size?: 'sm' | 'md'
  icon?: LucideIcon
  dot?: boolean | 'pulse'
  className?: string
  children?: React.ReactNode
}

type Props =
  | (BaseProps & { tone: StatusTone; stage?: undefined; status?: undefined })
  | (BaseProps & { stage: ProjectStage; revisionPaid?: boolean; tone?: undefined; status?: undefined })
  | (BaseProps & { status: ProjectStatus; tone?: undefined; stage?: undefined })

/**
 * Badge de status ligado aos mapas de tom. Passe `stage` (etapa do cliente),
 * `status` (legado do admin) ou `tone` direto. O label vem do mapa quando
 * `children` não é informado.
 */
export function StatusBadge(props: Props) {
  const { size = 'md', icon, dot, className, children } = props

  let tone: StatusTone
  let label: React.ReactNode = children
  if (props.stage) {
    tone = props.stage === 'em_revisao' && props.revisionPaid ? 'cobalt' : PROJECT_STAGE_TONE[props.stage]
    label ??= PROJECT_STAGE_LABELS[props.stage]
  } else if (props.status) {
    tone = LEGACY_STATUS_TONE[props.status]
    label ??= PROJECT_STATUS_LABELS[props.status]
  } else {
    tone = props.tone
  }

  return (
    <Badge tone={tone} size={size} icon={icon} dot={dot} className={className}>
      {label}
    </Badge>
  )
}

export default StatusBadge
