'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/cn'
import type { DemoSnippet } from './types'

interface Props {
  snippet: DemoSnippet | null
  className?: string
}

/** Painel "Ver código": HTML pré-realçado (shiki em build) + copiar. */
export function CodePanel({ snippet, className }: Props) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    if (!snippet) return
    try {
      await navigator.clipboard.writeText(snippet.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard indisponível: nada a fazer */
    }
  }

  return (
    <div className={cn('flex h-full min-h-0 flex-col bg-inset', className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
        <span className="font-mono text-[11px] text-muted">
          {snippet ? `${snippet.file} · ${snippet.lines} linhas` : 'Carregando código'}
        </span>
        <button
          type="button"
          onClick={copy}
          disabled={!snippet}
          className="press inline-flex h-7 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-secondary transition-colors hover:text-foreground disabled:opacity-50"
          aria-live="polite"
        >
          {copied ? <Check size={13} className="text-success" aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4 [&_pre]:m-0 [&_pre]:overflow-visible [&_pre]:bg-transparent!">
        {snippet ? (
          <div dangerouslySetInnerHTML={{ __html: snippet.html }} />
        ) : (
          <Skeleton variant="text" lines={12} />
        )}
      </div>
    </div>
  )
}

export default CodePanel
