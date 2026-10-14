import Link from 'next/link'
import { ArrowUpRight, DollarSign, MessageCircle, Target, Zap } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Card } from '@/components/ui/Card'
import { IconTile } from '@/components/ui/IconTile'
import { Sticker } from '@/components/ui/Sticker'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { WHATSAPP_URL } from '@/lib/constants'

/** Bento de 5 células = 5 conteúdos. Fundos: papel, laranja, tinta, papel, papel. Uma célula deslocada. */
export function Vantagens() {
  return (
    <section id="vantagens" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="type-h2 max-w-3xl text-foreground">
            Tudo para tirar seu site do papel, <span className="text-brand">sem complicação.</span>
          </h2>
          <span className="tech-index shrink-0">01 / vantagens</span>
        </ScrollReveal>

        <ScrollReveal stagger className="grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* A: prazo + pipeline real */}
          <Card padding="none" index="01" className="flex flex-col p-6 md:col-span-4 lg:p-8">
            <IconTile icon={Zap} tone="ink" size="lg" sticker className="mb-6" />
            <h3 className="type-h3 mb-3 text-foreground">Seu site no ar em até 14 dias úteis</h3>
            <p className="type-body-sm max-w-xl text-secondary">
              Após o envio das informações, criamos e entregamos seu site em até 14 dias úteis. Precisa antes? Ative o pacote Express e receba em até 7 dias úteis.
            </p>
            <div className="mt-auto pt-10">
              <ProjectStageStrip current="em_desenvolvimento" size="sm" labels="none" animateOnView />
              <p className="mt-3 font-mono text-[11px] text-muted">{'// exemplo do acompanhamento no painel: cada etapa visível, sem precisar perguntar'}</p>
            </div>
          </Card>

          {/* B: preço fixo (laranja chapado) */}
          <Card variant="brand" padding="none" index="02" className="flex flex-col p-6 md:col-span-2 lg:p-8">
            <IconTile icon={DollarSign} tone="ink" size="lg" sticker className="mb-6" />
            <h3 className="type-h3 mb-3 text-foreground">Preço fixo, sem orçamento escondido</h3>
            <p className="type-body-sm text-secondary">Você vê o valor antes de contratar. Sem reunião só para descobrir preço.</p>
            <div className="mt-auto pt-6">
              <Sticker tone="ink" size="sm">Sem surpresa no final</Sticker>
            </div>
          </Card>

          {/* C: suporte (bloco invertido) */}
          <Card variant="inverted" padding="none" index="03" className="flex flex-col p-6 md:col-span-2 lg:p-8">
            <IconTile icon={MessageCircle} tone="brand" size="lg" sticker className="mb-6" />
            <h3 className="type-h3 mb-3 text-foreground">Suporte pelo WhatsApp durante o projeto</h3>
            <p className="type-body-sm text-secondary">Fale direto com o time que está produzindo o seu site.</p>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-sweep mt-auto inline-flex w-fit items-center gap-1.5 pt-6 text-sm font-bold text-brand"
            >
              Abrir conversa
              <ArrowUpRight size={14} strokeWidth={2.5} aria-hidden="true" />
            </a>
          </Card>

          {/* D: design (deslocado para quebrar a simetria) */}
          <Card padding="none" index="04" className="flex flex-col p-6 md:col-span-2 md:mt-6 lg:p-8">
            <IconTile icon={Target} tone="brand" size="lg" sticker className="mb-6" />
            <h3 className="type-h3 mb-3 text-foreground">Design que gera confiança</h3>
            <p className="type-body-sm text-secondary">Sites pensados para apresentar sua empresa com clareza, profissionalismo e foco em contato comercial.</p>
          </Card>

          {/* E: processo */}
          <Card padding="none" index="05" className="flex flex-col p-6 md:col-span-2 lg:p-8">
            <h3 className="type-h3 mb-3 pr-16 text-foreground">Processo simples do início ao fim</h3>
            <p className="type-body-sm text-secondary">Escolha o modelo, envie as informações, acompanhe o projeto e receba seu site pronto.</p>
            <Link href="#como-funciona" className="group mt-auto flex items-center gap-2 pt-6" aria-label="Ver as 4 etapas">
              {[1, 2, 3, 4].map((n) => (
                <Sticker key={n} tone={n === 4 ? 'brand' : 'ink'} size="sm" className="h-8 w-8 px-0 font-display text-sm">
                  {n}
                </Sticker>
              ))}
              <span className="underline-sweep ml-2 text-sm font-bold text-brand-ink">Ver etapas</span>
            </Link>
          </Card>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default Vantagens
