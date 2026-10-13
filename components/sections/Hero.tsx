import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { HeroVisual } from '@/components/hero/HeroVisual'
import { CTA } from '@/lib/cta'

function WordReveal({ words, baseDelay = 0 }: { words: string[]; baseDelay?: number }) {
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          <span className="animate-word-reveal inline-block" style={{ animationDelay: `${baseDelay + i * 90}ms` }}>
            {word}
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </>
  )
}

/**
 * Hero: 4 elementos de texto (H1, sub, 2 CTAs). Stats e promoções vivem nos
 * stickers do visual e na faixa logo abaixo, não na coluna de texto.
 */
export function Hero() {
  return (
    <section className="relative flex items-center overflow-hidden aurora-bg lg:min-h-[min(100svh,900px)]">
      <div
        className="pointer-events-none absolute inset-0 tech-grid tech-grid-fade"
        style={{ '--grid-focus': '30% 45%' } as React.CSSProperties}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 hero-orb-drift" aria-hidden="true">
        <div
          className="absolute left-1/2 top-1/2 h-[900px] w-[900px] -translate-x-1/2 -translate-y-1/2"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(var(--brand-rgb),0.10) 0%, rgba(var(--brand-rgb),0.04) 40%, transparent 70%)',
            filter: 'blur(24px)',
          }}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 noise-overlay" aria-hidden="true" />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-6 pb-20 pt-28 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pb-24 lg:pt-24 xl:gap-16">
        <div className="z-(--z-raised)">
          <h1 className="type-display text-foreground mb-7">
            <span className="block overflow-hidden">
              <WordReveal words={['Seu', 'site', 'no', 'ar', 'em', 'até']} baseDelay={150} />
            </span>
            <span className="block overflow-hidden mt-1">
              <span className="animate-word-reveal inline-block gradient-text-subtle pb-1" style={{ animationDelay: '600ms' }}>
                2 semanas.
              </span>
            </span>
          </h1>

          <p className="type-body mb-9 max-w-lg text-secondary lg:text-lg animate-fade-up" style={{ animationDelay: '600ms' }}>
            Modelos prontos para empresas B2B. Preço fixo, sem reunião de orçamento, entrega em até 14 dias úteis.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row animate-fade-up" style={{ animationDelay: '720ms' }}>
            <Button size="lg" href="#sites" iconRight={ArrowRight} className="cta-glow w-full sm:w-auto">
              {CTA.verModelos}
            </Button>
            <Button size="lg" variant="outline" href="#como-funciona" className="w-full sm:w-auto">
              {CTA.comoFunciona}
            </Button>
          </div>
        </div>

        <div className="animate-fade-up px-2 sm:px-5 lg:px-0" style={{ animationDelay: '500ms' }}>
          <HeroVisual />
        </div>
      </div>
    </section>
  )
}

export default Hero
