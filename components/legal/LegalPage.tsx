import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Sticker } from '@/components/ui/Sticker'

export type LegalSection = {
  title: string
  paragraphs?: string[]
  items?: string[]
  footnote?: string
}

interface Props {
  eyebrow: string
  title: string
  intro: string
  updated: string
  summaryTitle: string
  summary: string[]
  sections: LegalSection[]
  crossLink: { href: string; label: string }
}

/** Casca das páginas legais: 1 eyebrow, resumo em card com sticker, seções numeradas. */
export default function LegalPage({ eyebrow, title, intro, updated, summaryTitle, summary, sections, crossLink }: Props) {
  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-32">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h1 className="type-h1 mb-5 text-foreground">{title}</h1>
        <p className="type-body max-w-2xl text-secondary lg:text-lg">{intro}</p>
        <p className="type-label mt-5 text-muted">Atualizado em {updated}</p>

        <Card spotlight className="mt-10" badge={<Sticker tone="ink" size="sm">Resumo</Sticker>}>
          <p className="type-label mb-4 text-muted">{summaryTitle}</p>
          <ul className="space-y-2.5">
            {summary.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm leading-relaxed text-secondary">
                <Check size={14} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-14 space-y-12">
          {sections.map((section, i) => (
            <section key={section.title}>
              <h2 className="type-h3 mb-4 flex items-baseline gap-3 text-foreground">
                <span className="font-mono text-xs font-medium tracking-mono text-brand-ink">{String(i + 1).padStart(2, '0')}</span>
                {section.title}
              </h2>
              {section.paragraphs?.map((p) => (
                <p key={p} className="type-body-sm mb-3 text-secondary lg:text-[15px]">
                  {p}
                </p>
              ))}
              {section.items && (
                <ul className="mb-3 mt-1 space-y-2">
                  {section.items.map((item) => (
                    <li key={item} className="type-body-sm flex items-start gap-2.5 text-secondary lg:text-[15px]">
                      <span className="mt-[11px] h-px w-3 shrink-0 bg-brand/60" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.footnote && <p className="type-small mt-2 text-muted">{section.footnote}</p>}
            </section>
          ))}
        </div>

        <div className="hairline-glow mt-16" />
        <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">
            Dúvidas? Fale com a gente em{' '}
            <a href="mailto:contato@crably.com.br" className="font-medium text-brand-ink transition-colors hover:text-brand">
              contato@crably.com.br
            </a>
          </p>
          <Link href={crossLink.href} className="press inline-flex items-center gap-1.5 text-sm font-medium text-secondary transition-colors hover:text-brand-ink">
            {crossLink.label}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  )
}
