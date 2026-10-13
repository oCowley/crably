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
    <section id="faq" className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <ScrollReveal className="lg:sticky lg:top-28">
          <h2 className="type-h2 mb-4 text-foreground">Perguntas frequentes</h2>
          <p className="type-body mb-8 text-secondary">Tudo o que você precisa saber antes de colocar seu site no ar.</p>

          <Card spotlight>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-elevated">
              <Image src="/images/whatsapp.png" alt="" width={22} height={22} />
            </div>
            <h3 className="type-title mb-1 text-foreground">Ainda com dúvida?</h3>
            <p className="type-body-sm mb-5 text-muted">Fale com a gente no WhatsApp e receba ajuda para escolher o modelo ideal.</p>
            <Button variant="secondary" size="sm" href={WHATSAPP_URL} external className="w-full">
              {CTA.whatsapp}
            </Button>
          </Card>
        </ScrollReveal>

        <div className="bento-card overflow-hidden">
          <ScrollReveal stagger className="divide-y divide-border-subtle">
            {FAQ_ITEMS.map((item, i) => {
              const isOpen = openIdx === i
              const panelId = `${baseId}-panel-${i}`
              const buttonId = `${baseId}-button-${i}`
              return (
                <div key={item.q} className="relative">
                  <span
                    className={cn('absolute bottom-0 left-0 top-0 w-0.5 bg-brand transition-opacity duration-300', isOpen ? 'opacity-100' : 'opacity-0')}
                    aria-hidden="true"
                  />
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      onClick={() => setOpenIdx(isOpen ? null : i)}
                      className="press group flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                    >
                      <span className={cn('text-sm font-semibold transition-colors duration-200', isOpen ? 'text-brand-ink' : 'text-foreground group-hover:text-brand-ink')}>
                        {item.q}
                      </span>
                      <Plus
                        size={16}
                        className={cn('shrink-0 transition-[transform,color] motion-snappy', isOpen ? 'rotate-45 text-brand' : 'text-muted')}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className={cn('grid transition-[grid-template-rows,opacity] motion-smooth', isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="type-body-sm max-w-xl px-5 pb-6 text-secondary sm:px-6">{item.a}</p>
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
