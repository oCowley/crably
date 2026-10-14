import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { HeroVisual } from '@/components/hero/HeroVisual'
import { CTA } from '@/lib/cta'

function WordReveal({ words, baseDelay = 0 }: { words: string[]; baseDelay?: number }) {
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          <span className="animate-word-reveal inline-block" style={{ animationDelay: `${baseDelay + i * 80}ms` }}>
            {word}
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </>
  )
}

/**
 * Hero: manchete gigante de ponta a ponta, depois uma linha assimétrica com o
 * texto à esquerda (fixo ao rolar no desktop) e o dashboard interativo à
 * direita. Quatro elementos de texto. `overflow-clip` em vez de hidden para
 * não virar contêiner de rolagem e o sticky funcionar.
 */
export function Hero() {
  return (
    <section className="relative overflow-clip border-b-2 border-ink">
      <div className="pointer-events-none absolute inset-0 tech-grid" style={{ '--grid-size': '80px' } as React.CSSProperties} aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-7xl px-6 pb-20 pt-32 lg:pb-28 lg:pt-40">
        <h1 className="type-display text-foreground">
          <span className="block overflow-hidden pb-[0.08em]">
            <WordReveal words={['Seu', 'site', 'no', 'ar', 'em']} baseDelay={120} />
          </span>
          <span className="block overflow-hidden pb-[0.08em]">
            <WordReveal words={['até']} baseDelay={520} />{' '}
            <span className="animate-word-reveal inline-block text-brand" style={{ animationDelay: '600ms' }}>
              2 semanas.
            </span>
            <span className="cursor-blink ml-[0.12em] inline-block h-[0.78em] w-[0.09em] translate-y-[0.08em] bg-brand" aria-hidden="true" />
          </span>
        </h1>

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:mt-14 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
          <div className="animate-fade-up lg:sticky lg:top-28 lg:pt-4" style={{ animationDelay: '650ms' }}>
            <p className="type-body max-w-md text-secondary lg:text-lg">
              Modelos prontos para empresas B2B. Preço fixo, sem reunião de orçamento, entrega em até 14 dias úteis.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Button size="lg" href="#sites" iconRight={ArrowRight} className="w-full sm:w-auto">
                {CTA.verModelos}
              </Button>
              <Button size="lg" variant="outline" href="#como-funciona" className="w-full sm:w-auto">
                {CTA.comoFunciona}
              </Button>
            </div>
          </div>

          <div className="animate-fade-up px-2 sm:px-4 lg:px-0" style={{ animationDelay: '500ms' }}>
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
