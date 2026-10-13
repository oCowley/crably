import Link from 'next/link'
import { DollarSign, MessageCircle, Target, Zap } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Card } from '@/components/ui/Card'
import { IconTile } from '@/components/ui/IconTile'
import { Sticker } from '@/components/ui/Sticker'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { WHATSAPP_URL } from '@/lib/constants'

/** Bento de 5 células = 5 conteúdos. Fundos variados: cobalt, sun, glass, brand, surface. */
export function Vantagens() {
  return (
    <section id="vantagens" className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal variant="blur-up" className="mb-14 text-center">
          <h2 className="type-h2 mx-auto max-w-2xl text-foreground">
            Tudo para tirar seu site do papel, <span className="gradient-text-subtle">sem complicação</span>
          </h2>
        </ScrollReveal>

        <ScrollReveal stagger className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* A: prazo + pipeline real */}
          <Card
            spotlight
            padding="none"
            className="md:col-span-4 flex flex-col p-6 lg:p-8 bg-[linear-gradient(135deg,rgba(var(--cobalt-rgb),0.14),transparent_55%)]"
          >
            <IconTile icon={Zap} tone="cobalt" size="lg" className="mb-5" />
            <h3 className="type-h3 mb-2 text-foreground">Seu site no ar em até 14 dias úteis</h3>
            <p className="type-body-sm max-w-xl text-secondary">
              Após o envio das informações, criamos e entregamos seu site em até 14 dias úteis. Precisa antes? Ative o pacote Express e receba em até 7 dias úteis.
            </p>
            <div className="mt-auto pt-8">
              <ProjectStageStrip current="em_desenvolvimento" size="sm" labels="none" animateOnView />
              <p className="type-small mt-3 text-muted">Exemplo de acompanhamento no painel: você vê cada etapa, sem precisar perguntar.</p>
            </div>
          </Card>

          {/* B: preço fixo */}
          <Card
            spotlight
            padding="none"
            className="md:col-span-2 flex flex-col p-6 lg:p-8 bg-[linear-gradient(160deg,rgba(var(--sun-rgb),0.18),transparent_60%)]"
          >
            <IconTile icon={DollarSign} tone="sun" size="lg" className="mb-5" />
            <h3 className="type-h3 mb-2 text-foreground">Preço fixo, sem orçamento escondido</h3>
            <p className="type-body-sm text-secondary">Você vê o valor antes de contratar. Sem reunião só para descobrir preço.</p>
            <div className="mt-auto pt-6">
              <Sticker tone="sun" size="sm">Sem surpresa no final</Sticker>
            </div>
          </Card>

          {/* C: suporte (glass sobre dot-grid) */}
          <div className="md:col-span-2 relative rounded-2xl dot-grid">
            <div className="glass-1 flex h-full flex-col rounded-2xl p-6 lg:p-8">
              <IconTile icon={MessageCircle} tone="success" size="lg" className="mb-5" />
              <h3 className="type-h3 mb-2 text-foreground vibrancy">Suporte pelo WhatsApp durante o projeto</h3>
              <p className="type-body-sm text-secondary">Fale direto com o time que está produzindo o seu site.</p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="press mt-auto inline-flex w-fit items-center gap-1.5 pt-6 text-sm font-semibold text-brand-ink hover:underline"
              >
                Abrir conversa
              </a>
            </div>
          </div>

          {/* D: design */}
          <Card
            spotlight
            padding="none"
            className="md:col-span-2 flex flex-col p-6 lg:p-8 bg-[linear-gradient(160deg,rgba(var(--brand-rgb),0.14),transparent_60%)]"
          >
            <IconTile icon={Target} tone="brand" size="lg" className="mb-5" />
            <h3 className="type-h3 mb-2 text-foreground">Design que gera confiança</h3>
            <p className="type-body-sm text-secondary">
              Sites pensados para apresentar sua empresa com clareza, profissionalismo e foco em contato comercial.
            </p>
          </Card>

          {/* E: processo */}
          <Card spotlight padding="none" className="md:col-span-2 flex flex-col p-6 lg:p-8">
            <h3 className="type-h3 mb-2 text-foreground">Processo simples do início ao fim</h3>
            <p className="type-body-sm text-secondary">Escolha o modelo, envie as informações, acompanhe o projeto e receba seu site pronto.</p>
            <Link href="#como-funciona" className="mt-auto flex items-center gap-2 pt-6" aria-label="Ver as 4 etapas">
              {[1, 2, 3, 4].map((n) => (
                <Sticker key={n} tone="ink" size="sm" className="h-7 w-7 px-0 font-display text-xs">
                  {n}
                </Sticker>
              ))}
              <span className="ml-1 text-sm font-semibold text-brand-ink">Ver etapas</span>
            </Link>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default Vantagens
