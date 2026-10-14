import { ArrowRight } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sticker } from '@/components/ui/Sticker'
import { STEPS } from '@/content/landing'
import { CTA } from '@/lib/cta'

/** Stepper horizontal em lg (2x2 em md, coluna no mobile). Números em stickers; o último é laranja. */
export function ComoFunciona() {
  return (
    <section id="como-funciona" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="type-h2 max-w-2xl text-foreground">Seu site pronto em 4 etapas simples</h2>
          <span className="tech-index shrink-0">03 / processo</span>
        </ScrollReveal>

        <div className="relative">
          <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 bg-ink lg:block" aria-hidden="true" />
          <ScrollReveal stagger className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <Card key={step.title} as="article" padding="none" className="group relative flex flex-col gap-4 p-6">
                <div className="flex items-center justify-between">
                  <Sticker tone={step.tone} size="md" className="h-11 w-11 px-0 font-display text-lg">
                    {i + 1}
                  </Sticker>
                  <step.icon size={22} strokeWidth={2.5} className="text-muted transition-colors group-hover:text-brand" aria-hidden="true" />
                </div>
                <h3 className="type-h3 text-foreground">{step.title}</h3>
                <p className="type-body-sm text-secondary">{step.desc}</p>
              </Card>
            ))}
          </ScrollReveal>
        </div>

        <div className="mt-12 flex justify-center">
          <Button size="lg" href="#sites" iconRight={ArrowRight}>
            {CTA.verModelos}
          </Button>
        </div>
      </div>
    </section>
  )
}

export default ComoFunciona
