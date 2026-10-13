import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { STEPS } from '@/content/landing'
import { CTA } from '@/lib/cta'

/** Stepper horizontal em lg (2x2 em md, coluna no mobile). Números em stickers com significado. */
export function ComoFunciona() {
  return (
    <section id="como-funciona" className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal variant="blur-up" className="mb-14 text-center">
          <h2 className="type-h2 text-foreground">Seu site pronto em 4 etapas simples</h2>
        </ScrollReveal>

        <div className="relative">
          <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-5 hidden h-px bg-border lg:block" aria-hidden="true" />
          <ScrollReveal stagger className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <article key={step.title} className="group relative flex flex-col gap-4 rounded-2xl bg-surface border border-border p-6 transition-[border-color,box-shadow,transform] motion-snappy hover:-translate-y-1 hover:border-brand/30 hover:shadow-card-hover">
                <div className="flex items-center justify-between">
                  <Sticker tone={step.tone} size="md" className="h-10 w-10 px-0 font-display text-base">
                    {i + 1}
                  </Sticker>
                  <step.icon size={22} className="text-muted transition-colors group-hover:text-brand" aria-hidden="true" />
                </div>
                <h3 className="type-h3 text-foreground">{step.title}</h3>
                <p className="type-body-sm text-secondary">{step.desc}</p>
              </article>
            ))}
          </ScrollReveal>
        </div>

        <div className="mt-12 flex justify-center">
          <Button size="lg" href="#sites" className="cta-glow">
            {CTA.verModelos}
          </Button>
        </div>
      </div>
    </section>
  )
}

export default ComoFunciona
