import Image from 'next/image'
import { Globe, Heart, Rocket, ShieldCheck } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { IconTile } from '@/components/ui/IconTile'

const VALUES = [
  { icon: Rocket, title: 'Velocidade', desc: 'Seu site entregue em até 14 dias úteis após o envio das informações.' },
  { icon: Heart, title: 'Cuidado', desc: 'Cada projeto é criado com atenção ao posicionamento e à apresentação da sua empresa.' },
  { icon: Globe, title: 'Alcance', desc: 'Atendimento 100% remoto para empresas em todo o Brasil.' },
  { icon: ShieldCheck, title: 'Transparência', desc: 'Preço claro, etapas definidas e acompanhamento durante o projeto.' },
]

/** Um único split editorial: foto do time com moldura e sombra dura + manifesto + 4 valores. */
export function Sobre() {
  return (
    <section id="sobre" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <ScrollReveal variant="scale" className="order-2 lg:order-1">
          <figure id="equipe" className="relative">
            <div className="hatch absolute -bottom-6 -left-6 -z-10 h-full w-full border-2 border-ink" aria-hidden="true" />
            <div className="relative overflow-hidden border-2 border-ink shadow-panel">
              <Image
                src="/images/crably.webp"
                alt="Equipe Crably: Oliver Cowley (CTO), Guilherme Schmitz (CCO) e Gustavo Pavaneli (CMO)"
                width={1397}
                height={1126}
                quality={80}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-full w-full object-cover"
              />
            </div>
            <figcaption className="type-label mt-5 text-muted">fig. 02: Oliver, Guilherme e Gustavo, o time da Crably</figcaption>
          </figure>
        </ScrollReveal>

        <ScrollReveal className="order-1 lg:order-2">
          <p className="eyebrow mb-4">Quem somos</p>
          <h2 className="type-h2 mb-6 text-foreground">
            Nascemos para <span className="text-brand">simplificar</span> a web.
          </h2>
          <p className="type-body mb-4 text-secondary">
            A Crably nasceu para ajudar empresas B2B a saírem do improviso digital com sites profissionais, preço claro e processo simples.
          </p>
          <p className="type-body mb-10 text-secondary">
            Em vez de projetos longos, reuniões desnecessárias e orçamentos confusos, criamos uma forma mais direta de colocar sua empresa no ar: escolha o modelo, envie as informações e acompanhe cada etapa até a entrega.
          </p>

          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {VALUES.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <IconTile icon={item.icon} tone="ink" size="sm" />
                <div>
                  <p className="text-sm font-bold text-foreground">{item.title}</p>
                  <p className="type-small mt-0.5 text-muted">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  )
}

export default Sobre
