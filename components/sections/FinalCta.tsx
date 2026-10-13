import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { WHATSAPP_URL } from '@/lib/constants'
import { CTA } from '@/lib/cta'

/** CTA final full-bleed: anéis estáticos, grid técnico, sticker de desconto inclinado. */
export function FinalCta() {
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:py-40">
      <div className="hairline-glow absolute inset-x-0 top-0" />
      <div
        className="pointer-events-none absolute inset-0 tech-grid tech-grid-fade"
        style={{ '--grid-focus': '50% 100%' } as React.CSSProperties}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 130%, rgba(var(--brand-rgb),0.18) 0%, transparent 60%)' }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10" aria-hidden="true" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/10" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 noise-overlay" aria-hidden="true" />

      <ScrollReveal className="relative z-(--z-raised) mx-auto max-w-3xl text-center">
        <Sticker tone="sun" size="md" tilt={-2} className="mb-8">
          15% OFF na 1ª compra
        </Sticker>
        <h2 className="type-display mb-6 text-foreground">
          Seu site profissional <span className="gradient-text-subtle">começa aqui.</span>
        </h2>
        <p className="type-body mx-auto mb-10 max-w-lg text-secondary lg:text-lg">
          Escolha o modelo, veja o preço antes de contratar e receba seu site em até 14 dias úteis.
        </p>
        <div className="flex flex-col items-center gap-5">
          <Button size="xl" href="/login?mode=register" iconRight={ArrowRight} className="cta-glow px-12">
            {CTA.comecar}
          </Button>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="press inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            Prefere conversar antes? Chame no WhatsApp
            <Image src="/images/whatsapp.png" alt="" width={16} height={16} className="shrink-0" />
          </a>
        </div>
      </ScrollReveal>
    </section>
  )
}

export default FinalCta
