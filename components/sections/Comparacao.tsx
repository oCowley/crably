import { ArrowRight, Check, ShieldCheck, X } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconTile } from '@/components/ui/IconTile'
import { Sticker } from '@/components/ui/Sticker'
import { COMPARISON_ROWS } from '@/content/landing'
import { CTA } from '@/lib/cta'

/** Tabela semântica (scope col/row): cabeçalho em tinta, coluna Crably em laranja. */
export function Comparacao() {
  return (
    <section id="comparacao" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-5xl">
        <ScrollReveal className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="type-h2 text-foreground">Crably, freelancer ou agência?</h2>
            <p className="type-body mt-4 text-secondary">Processo simples, preço claro e prazo definido desde o início.</p>
          </div>
          <span className="tech-index shrink-0">04 / comparação</span>
        </ScrollReveal>

        <ScrollReveal delay={1}>
          <div className="hidden border-2 border-ink bg-surface shadow-card md:block">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-ink text-background">
                  <th scope="col" className="type-label px-5 py-5 text-left">
                    Critério
                  </th>
                  <th scope="col" className="bg-brand px-5 py-4 text-center text-on-brand">
                    <div className="inline-flex flex-col items-center gap-2">
                      <span className="font-display text-xl font-bold">Crably</span>
                      <Sticker tone="ink" size="sm">Recomendado</Sticker>
                    </div>
                  </th>
                  <th scope="col" className="type-label px-5 py-5 text-center">
                    Freelancer
                  </th>
                  <th scope="col" className="type-label px-5 py-5 text-center">
                    Agência
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-ink">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-5 py-4 text-left font-display text-base font-bold text-foreground">
                      {row.label}
                    </th>
                    <td className="border-x-2 border-ink bg-brand/10 px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-2">
                        <Check size={16} strokeWidth={3} className="shrink-0 text-brand" aria-hidden="true" />
                        <span className="text-sm font-semibold text-foreground">{row.crably}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-2">
                        <X size={15} className="shrink-0 text-faint" aria-hidden="true" />
                        <span className="text-sm text-muted">{row.freelancer}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-2">
                        <X size={15} className="shrink-0 text-faint" aria-hidden="true" />
                        <span className="text-sm text-muted">{row.agencia}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-4 md:hidden">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.label} className="bento-card p-4">
                <p className="type-label mb-3 text-muted">{row.label}</p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3 border-l-4 border-brand bg-brand/10 py-2 pl-3 pr-2">
                    <span className="shrink-0 text-sm font-bold text-brand-ink">Crably</span>
                    <span className="text-right text-sm font-semibold text-foreground">{row.crably}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pl-4 pr-2">
                    <span className="shrink-0 text-sm text-muted">Freelancer</span>
                    <span className="text-right text-sm text-muted">{row.freelancer}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pl-4 pr-2">
                    <span className="shrink-0 text-sm text-muted">Agência</span>
                    <span className="text-right text-sm text-muted">{row.agencia}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={2} className="mt-12">
          <Card id="garantia" variant="inverted" padding="none" className="flex flex-col items-start gap-6 p-6 sm:p-8 md:flex-row md:items-center">
            <IconTile icon={ShieldCheck} tone="brand" size="lg" sticker />
            <div className="flex-1">
              <h3 className="type-h3 mb-1 text-foreground">Contrate com segurança</h3>
              <p className="type-body-sm max-w-xl text-secondary">
                Preço claro, pagamento seguro e acompanhamento durante todo o projeto. Você sabe o que contratou, em que etapa seu site está e quando vai receber.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {['Pagamento seguro', 'Preço fixo', 'Suporte WhatsApp'].map((label) => (
                <Sticker key={label} tone="surface" size="sm">
                  {label}
                </Sticker>
              ))}
            </div>
          </Card>
        </ScrollReveal>

        <div className="mt-12 flex justify-center">
          <Button size="lg" href="#sites" iconRight={ArrowRight}>
            {CTA.verModelos}
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Comparacao
