import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { WHATSAPP_URL } from '@/lib/constants'
import { CTA } from '@/lib/cta'

/** CTA final: bloco laranja de ponta a ponta, grid técnico em tinta, manchete gigante e botão preto. */
export function FinalCta() {
  return (
    <section className="brand-block relative overflow-hidden border-x-0 px-4 py-24 shadow-none sm:px-6 sm:py-32 lg:py-40">
      <div className="pointer-events-none absolute inset-0 tech-grid" style={{ '--grid-size': '64px' } as React.CSSProperties} aria-hidden="true" />

      <ScrollReveal className="relative z-(--z-raised) mx-auto max-w-4xl text-center">
        <Sticker tone="ink" size="md" tilt={-2} className="mb-8">
          15% OFF na 1ª compra
        </Sticker>
        <h2 className="type-display mb-6 text-foreground">Seu site profissional começa aqui.</h2>
        <p className="type-body mx-auto mb-10 max-w-lg text-secondary lg:text-lg">
          Escolha o modelo, veja o preço antes de contratar e receba seu site em até 14 dias úteis.
        </p>
        <div className="flex flex-col items-center gap-6">
          <Button size="xl" variant="sticker" tone="ink" href="/login?mode=register" iconRight={ArrowRight} className="px-12">
            {CTA.comecar}
          </Button>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="underline-sweep inline-flex items-center gap-2 text-sm font-bold text-foreground">
            Prefere conversar antes? Chame no WhatsApp
            <Image src="/images/whatsapp.png" alt="" width={16} height={16} className="shrink-0" />
          </a>
        </div>
      </ScrollReveal>
    </section>
  )
}

export default FinalCta
