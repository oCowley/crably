import Image from 'next/image'
import { Globe, Heart, Rocket, ShieldCheck } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { IconTile } from '@/components/ui/IconTile'
import { Sticker } from '@/components/ui/Sticker'

/* Fotos recortadas com o mesmo enquadramento (originais em /images/*-ft.png). */
const TEAM = [
  { name: 'Oliver Cowley', role: 'CTO', photo: '/images/team/oliver.jpg' },
  { name: 'Guilherme Schmitz', role: 'CCO', photo: '/images/team/guilherme.jpg' },
  { name: 'Gustavo Pavaneli', role: 'CMO', photo: '/images/team/gustavo.jpg' },
]

const VALUES = [
  { icon: Rocket, title: 'Velocidade', desc: 'Seu site entregue em até 14 dias úteis após o envio das informações.' },
  { icon: Heart, title: 'Cuidado', desc: 'Cada projeto é criado com atenção ao posicionamento e à apresentação da sua empresa.' },
  { icon: Globe, title: 'Alcance', desc: 'Atendimento 100% remoto para empresas em todo o Brasil.' },
  { icon: ShieldCheck, title: 'Transparência', desc: 'Preço claro, etapas definidas e acompanhamento durante o projeto.' },
]

/** Split editorial: cards de perfil do time + manifesto + 4 valores. */
export function Sobre() {
  return (
    <section id="sobre" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <ScrollReveal variant="scale" className="order-2 lg:order-1">
          <div id="equipe">
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-label="Time da Crably">
              {TEAM.map((person) => (
                <li key={person.name} className="bento-card flex items-center gap-4 p-3 sm:flex-col sm:items-stretch sm:gap-0 sm:p-0">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden border-2 border-ink bg-white sm:aspect-square sm:h-auto sm:w-full sm:border-0 sm:border-b-2">
                    <Image
                      src={person.photo}
                      alt={`${person.name}, ${person.role} da Crably`}
                      fill
                      sizes="(min-width: 1024px) 180px, (min-width: 640px) 30vw, 80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 sm:p-4">
                    {/* 2 linhas reservadas: nomes curtos e longos deixam o cargo na mesma altura */}
                    <p className="font-display text-base font-bold leading-snug text-foreground sm:line-clamp-2 sm:min-h-[2lh]">{person.name}</p>
                    <Sticker tone="brand" size="sm" className="mt-2">
                      {person.role}
                    </Sticker>
                  </div>
                </li>
              ))}
            </ul>
            <p className="type-label mt-5 text-muted">fig. 02: o time por trás da Crably</p>
          </div>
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
