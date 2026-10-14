import type { Metadata } from 'next'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { CatalogGrid } from '@/components/catalog/CatalogGrid'
import { Hero } from '@/components/sections/Hero'
import { TickerStrip } from '@/components/sections/TickerStrip'
import { Vantagens } from '@/components/sections/Vantagens'
import { ComoFunciona } from '@/components/sections/ComoFunciona'
import { Comparacao } from '@/components/sections/Comparacao'
import { Avaliacoes } from '@/components/sections/Avaliacoes'
import { Sobre } from '@/components/sections/Sobre'
import FAQ from '@/components/sections/FAQ'
import { FinalCta } from '@/components/sections/FinalCta'
import { FAQ_ITEMS } from '@/content/landing'
import { WHATSAPP_HELP_URL } from '@/lib/catalog'

// Trava explícita: a landing DEVE ser prerenderizada estática (TTFB via CDN).
export const dynamic = 'force-static'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const SITE_URL = 'https://www.crably.com.br'

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Crably',
    url: SITE_URL,
    description: 'Sites profissionais com preço fixo e entrega em até 14 dias úteis.',
    logo: `${SITE_URL}/images/icone-crably.png`,
    sameAs: ['https://www.instagram.com/crably.com.br/', 'https://linkedin.com/company/crably'],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Crably',
    url: SITE_URL,
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  },
]

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Hero />
      <TickerStrip />
      <Vantagens />

      <div className="hairline-glow" />

      <section id="sites" className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
        <div className="mx-auto max-w-6xl">
          <ScrollReveal className="mb-12 max-w-2xl">
            <p className="eyebrow mb-4">Modelos de site</p>
            <h2 className="type-h2 text-foreground">Escolha o site ideal para sua empresa</h2>
            <p className="type-body mt-5 text-secondary lg:text-lg">
              Modelos prontos para empresas B2B, com preço visível antes de contratar e entrega em até 14 dias úteis após o envio das informações.
            </p>
            <p className="type-body-sm mt-2 text-muted">
              Não sabe qual escolher?{' '}
              <a href={WHATSAPP_HELP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-ink hover:underline">
                Chame a gente no WhatsApp.
              </a>
            </p>
          </ScrollReveal>

          <CatalogGrid mode="landing" />
        </div>
      </section>

      <div className="hairline-glow" />
      <ComoFunciona />
      <div className="hairline-glow" />
      <Comparacao />
      <div className="hairline-glow" />
      <Avaliacoes />
      <div className="hairline-glow" />
      <Sobre />
      <div className="hairline-glow" />
      <FAQ />
      <FinalCta />
    </>
  )
}
