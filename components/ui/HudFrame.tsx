import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  /** Texto da pill de endereço (ex.: app.crably.com.br/dashboard). */
  url?: string
  title?: string
  /** Slot à direita da barra (toggles, botões). */
  actions?: ReactNode
  /** Mantido por compatibilidade; a barra é sempre sólida no v4. */
  glass?: boolean
  className?: string
  bodyClassName?: string
  children: ReactNode
}

/** Chrome de janela para hero, demos e previews: 2px de tinta, barra sólida, três quadrados. */
export function HudFrame({ url, title, actions, className, bodyClassName, children }: Props) {
  return (
    <div className={cn('hud-frame', className)}>
      <div className="hud-bar">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 border-2 border-ink bg-brand" />
          <span className="h-2.5 w-2.5 border-2 border-ink" />
          <span className="h-2.5 w-2.5 border-2 border-ink" />
        </span>
        {title && <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-label text-secondary">{title}</span>}
        {url && (
          <span className="ml-auto flex h-6 min-w-0 max-w-[60%] items-center gap-1.5 border-2 border-ink bg-surface px-2.5 font-mono text-[11px] text-muted">
            <Lock size={10} aria-hidden="true" />
            <span className="truncate">{url}</span>
          </span>
        )}
        {actions && <span className={cn('flex items-center gap-1', !url && 'ml-auto')}>{actions}</span>}
      </div>
      <div className={bodyClassName}>{children}</div>
    </div>
  )
}

export default HudFrame
