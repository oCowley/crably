import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  /** Botões à direita. */
  actions?: ReactNode
  /** Linha de stickers/badges sob o título. */
  meta?: ReactNode
  backHref?: string
  backLabel?: string
  className?: string
}

export function PageHeader({ eyebrow, title, description, actions, meta, backHref, backLabel = 'Voltar', className }: Props) {
  return (
    <header className={cn('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            {backLabel}
          </Link>
        )}
        {eyebrow && <p className="type-label text-muted mb-2">{eyebrow}</p>}
        <h1 className="type-h2 text-foreground">{title}</h1>
        {description && <p className="type-body-sm text-muted mt-1.5 max-w-prose">{description}</p>}
        {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export default PageHeader
