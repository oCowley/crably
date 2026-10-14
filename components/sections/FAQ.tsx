'use client'

import { useId, useState } from 'react'
import Image from 'next/image'
import { Plus } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { FAQ_ITEMS } from '@/content/landing'
import { WHATSAPP_URL } from '@/lib/constants'
import { CTA } from '@/lib/cta'
import { cn } from '@/lib/cn'

/** Accordion com animação de grid-rows (sem maxHeight mágico), aria-expanded/controls. */
export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null)
  const baseId = useId()

  return (
    <section id="faq" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <ScrollReveal className="lg:sticky lg:top-28">
          <span className="tech-index mb-5 block">06 / dúvidas</span>
          <h2 className="type-h2 mb-4 text-foreground">Perguntas frequentes</h2>
          <p className="type-body mb-8 text-secondary">Tudo o que você precisa saber antes de colocar seu site no ar.</p>

          <Card>
            <div className="mb-4 flex h-11 w-11 items-center justify-center border-2 border-ink bg-surface shadow-sticker-sm">
              <Image src="/images/whatsapp.png" alt="" width={22} height={22} />
            </div>
            <h3 className="type-title mb-1 text-foreground">Ainda com dúvida?</h3>
            <p className="type-body-sm mb-5 text-muted">Fale com a gente no WhatsApp e receba ajuda para escolher o modelo ideal.</p>
            <Button variant="secondary" size="sm" href={WHATSAPP_URL} external className="w-full">
              {CTA.whatsapp}
            </Button>
          </Card>
        </ScrollReveal>

        <div className="bento-card">
          <ScrollReveal stagger className="divide-y-2 divide-ink">
            {FAQ_ITEMS.map((item, i) => {
              const isOpen = openIdx === i
              const panelId = `${baseId}-panel-${i}`
              const buttonId = `${baseId}-button-${i}`
              return (
                <div key={item.q} className="relative">
                  <span className={cn('absolute bottom-0 left-0 top-0 w-1 bg-brand transition-opacity duration-300', isOpen ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      onClick={() => setOpenIdx(isOpen ? null : i)}
                      className="press group flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                    >
                      <span className="flex items-center gap-4">
                        <span className="font-mono text-xs font-bold text-muted">{String(i + 1).padStart(2, '0')}</span>
                        <span className={cn('text-sm font-bold transition-colors duration-200', isOpen ? 'text-brand-ink' : 'text-foreground group-hover:text-brand-ink')}>{item.q}</span>
                      </span>
                      <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink transition-[transform,background-color,color] motion-snappy', isOpen ? 'rotate-45 bg-brand text-on-brand' : 'bg-surface text-foreground')}>
                        <Plus size={14} strokeWidth={3} aria-hidden="true" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn('grid transition-[grid-template-rows,opacity] motion-smooth', isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="type-body-sm max-w-xl px-5 pb-6 pl-[3.75rem] text-secondary sm:px-6 sm:pl-16">{item.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
