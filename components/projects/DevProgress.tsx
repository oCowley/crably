import { ProgressSteps } from '@/components/ui/ProgressSteps'
import { DEV_STEPS } from '@/lib/dev-steps'

interface Props {
  /** Índice da sub-etapa atual (DEV_STEPS.length = concluído). */
  progress: number
  interactive?: boolean
  onStepClick?: (index: number) => void
  busyIndex?: number | null
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

/** Sub-etapas do desenvolvimento (cliente lê; dev marca). */
export function DevProgress({ progress, interactive = false, onStepClick, busyIndex = null, orientation = 'vertical', className }: Props) {
  return (
    <ProgressSteps
      steps={DEV_STEPS.map((s) => ({ label: s.label }))}
      current={progress}
      tone="cobalt"
      orientation={orientation}
      interactive={interactive}
      onStepClick={onStepClick}
      busyIndex={busyIndex}
      className={className}
    />
  )
}

export default DevProgress
