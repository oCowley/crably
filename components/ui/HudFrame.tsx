import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  /** Texto da pill de endereço (ex.: app.crably.com.br/dashboard). */
  url?: string
  title?: string
  /** Slot à direita da barra (toggles, botões). */
  actions?: ReactNode
  /** Barra em glass-2 (sobre imagem/hero). */
  glass?: boolean
  className?: string
  bodyClassName?: string
  children: ReactNode
}

/** Chrome de janela de navegador para hero, demos e previews. Sem bolinhas coloridas. */
export function HudFrame({ url, title, actions, glass = false, className, bodyClassName, children }: Props) {
  return (
    <div className={cn('hud-frame', className)}>
      <div className={cn('hud-bar', glass && 'glass-2 border-x-0 border-t-0 rounded-none shadow-none')}>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-border-strong" />
          <span className="w-2 h-2 rounded-full bg-border-strong" />
          <span className="w-2 h-2 rounded-full bg-border-strong" />
        </span>
        {title && <span className="type-small font-medium text-secondary truncate">{title}</span>}
        {url && (
          <span className="ml-auto flex min-w-0 max-w-[60%] items-center gap-1.5 h-6 px-3 rounded-full bg-inset border border-border font-mono text-[11px] text-muted">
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
