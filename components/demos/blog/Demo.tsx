'use client'

import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { ArrowLeft, Clock, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import { DemoButton } from '../primitives'
import type { DemoProps } from '../types'
import { ARTICLES, FILTERS, art, type Article, type Filter } from './data'

function normalize(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

// @snippet:start
/** Filtro por categoria + busca ao vivo, derivado com useMemo (sem estado duplicado). */
function useArticles(filter: Filter, search: string) {
  return useMemo(() => {
    const q = normalize(search.trim())
    return ARTICLES.filter((a) => (filter === 'Todos' || a.category === filter) && (!q || normalize(`${a.title} ${a.excerpt}`).includes(q)))
  }, [filter, search])
}

/** Grade editorial: o primeiro resultado é destaque; os cards reordenam com `layout`. */
function ArticleGrid({ articles, onOpen }: { articles: Article[]; onOpen: (a: Article) => void }) {
  return (
    <m.div layout className="grid gap-4 @md:grid-cols-2 @lg:grid-cols-3">
      <AnimatePresence initial={false}>
        {articles.map((a, i) => (
          <m.article
            key={a.id}
            layout
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1, transition: springs.smooth }}
            exit={{ opacity: 0, scale: 0.97, transition: springs.exit }}
            className={cn('group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-surface', i === 0 && '@md:col-span-2')}
            onClick={() => onOpen(a)}
          >
            <div className={cn('transition-transform duration-500 group-hover:scale-[1.02]', i === 0 ? 'aspect-[21/9]' : 'aspect-[16/9]')} style={{ background: art(a.stop) }} aria-hidden="true" />
            <div className="flex flex-1 flex-col gap-2 p-4">
              <span className="w-fit rounded-full bg-(--demo-accent)/10 px-2 py-0.5 text-[11px] font-semibold text-(--demo-accent)">{a.category}</span>
              <h3 className={cn('font-semibold leading-snug', i === 0 ? 'text-lg @md:text-xl' : 'text-sm')}>{a.title}</h3>
              <p className="line-clamp-2 text-xs text-muted">{a.excerpt}</p>
              <p className="mt-auto pt-2 text-[11px] text-muted">
                {a.author}. {a.readMinutes} min de leitura
              </p>
            </div>
          </m.article>
        ))}
      </AnimatePresence>
    </m.div>
  )
}
// @snippet:end

export default function Demo({ device }: DemoProps) {
  const [filter, setFilter] = useState<Filter>('Todos')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState<Article | null>(null)
  const articles = useArticles(filter, search)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="relative min-h-full bg-background text-foreground" data-device={device}>
      <header className="border-b border-border bg-surface px-4 py-3 @md:px-6">
        <div className="flex flex-col gap-3 @md:flex-row @md:items-center @md:justify-between">
          <span className="font-display text-xl font-bold tracking-tight">Portal Horizonte</span>
          <label className="relative block w-full @md:w-64">
            <span className="sr-only">Buscar</span>
            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar notícias"
              className="h-10 w-full rounded-lg border border-border bg-inset pl-9 pr-3 text-sm text-foreground placeholder:text-muted focus:border-(--demo-accent) focus:outline-none focus:ring-2 focus:ring-(--demo-accent)/20"
            />
          </label>
        </div>
        <div className="mt-3 flex gap-4 overflow-x-auto" role="tablist" aria-label="Categorias">
          {FILTERS.map((f) => (
            <button key={f} type="button" role="tab" aria-selected={filter === f} onClick={() => setFilter(f)} className={cn('relative shrink-0 pb-2 text-sm font-medium transition-colors', filter === f ? 'text-foreground' : 'text-muted hover:text-foreground')}>
              {f}
              {filter === f && <m.span layoutId="horizonte-tab" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-(--demo-accent)" transition={springs.snappy} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </header>

      <main className="px-4 py-5 @md:px-6">
        {articles.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-14 text-center">
            <p className="text-sm text-muted">Nenhum resultado para “{search}”.</p>
            <DemoButton variant="outline" size="sm" onClick={() => setSearch('')}>Limpar busca</DemoButton>
          </div>
        ) : (
          <ArticleGrid articles={articles} onOpen={setOpen} />
        )}
      </main>

      <footer className="border-t border-border px-4 py-4 text-xs text-muted @md:px-6">Portal Horizonte. Gramado e Canela, RS.</footer>

      <AnimatePresence>
        {open && (
          <m.div
            role="dialog"
            aria-labelledby="horizonte-reader-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0, transition: springs.smooth }}
            exit={{ opacity: 0, y: 24, transition: springs.exit }}
            className="absolute inset-0 z-(--z-sticky) overflow-auto bg-background"
          >
            <div className="sticky top-0 border-b border-border bg-surface/90 px-4 py-2 backdrop-blur @md:px-6">
              <DemoButton variant="ghost" size="sm" onClick={() => setOpen(null)}>
                <ArrowLeft size={14} aria-hidden="true" />Voltar
              </DemoButton>
            </div>
            <article className="mx-auto max-w-2xl px-4 py-6 @md:px-6">
              <span className="rounded-full bg-(--demo-accent)/10 px-2 py-0.5 text-[11px] font-semibold text-(--demo-accent)">{open.category}</span>
              <h1 id="horizonte-reader-title" className="mt-3 text-2xl font-bold leading-tight tracking-tight @md:text-3xl">{open.title}</h1>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                {open.author}
                <span className="flex items-center gap-1"><Clock size={12} aria-hidden="true" />{open.readMinutes} min</span>
              </p>
              <div className="mt-5 aspect-[21/9] rounded-2xl" style={{ background: art(open.stop) }} aria-hidden="true" />
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-secondary">
                <p className="text-base text-foreground">{open.excerpt}</p>
                {open.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </article>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
