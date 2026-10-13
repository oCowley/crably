import { Check, ShieldCheck, X } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { IconTile } from '@/components/ui/IconTile'
import { Sticker } from '@/components/ui/Sticker'
import { COMPARISON_ROWS } from '@/content/landing'
import { CTA } from '@/lib/cta'

/** Tabela semântica (scope col/row) com a coluna Crably destacada pelo CSS de #comparacao. */
export function Comparacao() {
  return (
    <section id="comparacao" className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-5xl">
        <ScrollReveal variant="blur-up" className="mb-14 text-center">
          <h2 className="type-h2 text-foreground">Crably, freelancer ou agência?</h2>
          <p className="type-body mx-auto mt-4 max-w-2xl text-secondary">
            Processo simples, preço claro e prazo definido desde o início.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={1}>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full">
              <thead>
                <tr>
                  <th scope="col" className="px-4 py-4 text-left text-sm font-medium text-muted">
                    <span className="sr-only">Critério</span>
                  </th>
                  <th scope="col" className="px-4 py-4 text-center">
                    <div className="inline-flex flex-col items-center gap-2">
                      <span className="font-display text-base font-bold text-brand-ink">Crably</span>
                      <Sticker tone="sun" size="sm">Recomendado</Sticker>
                    </div>
                  </th>
                  <th scope="col" className="px-4 py-4 text-center text-sm font-semibold text-secondary">Freelancer</th>
                  <th scope="col" className="px-4 py-4 text-center text-sm font-semibold text-secondary">Agência</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="border-t border-border">
                    <th scope="row" className="px-4 py-4 text-left text-base font-medium text-secondary">{row.label}</th>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <Check size={16} className="shrink-0 text-success" aria-hidden="true" />
                        <span className="text-base font-medium text-foreground">{row.crably}</span>
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <X size={16} className="shrink-0 text-faint" aria-hidden="true" />
                        <span className="text-base text-muted">{row.freelancer}</span>
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5">
                        <X size={16} className="shrink-0 text-faint" aria-hidden="true" />
                        <span className="text-base text-muted">{row.agencia}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.label} className="bento-card p-4">
                <p className="type-label mb-3 text-muted">{row.label}</p>
                <div className="space-y-2">
                  <div className="-ml-1 flex items-center justify-between gap-3 rounded-r-lg border-l-2 border-brand bg-brand/5 py-1.5 pl-3 pr-2">
                    <span className="shrink-0 text-sm font-bold text-brand-ink">Crably</span>
                    <span className="text-right text-sm text-foreground">{row.crably}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pl-2">
                    <span className="shrink-0 text-sm text-muted">Freelancer</span>
                    <span className="text-right text-sm text-muted">{row.freelancer}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 pl-2">
                    <span className="shrink-0 text-sm text-muted">Agência</span>
                    <span className="text-right text-sm text-muted">{row.agencia}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={2} className="mt-12">
          <Card id="garantia" variant="glass" padding="none" className="flex flex-col items-start gap-6 p-6 sm:p-8 md:flex-row md:items-center">
            <IconTile icon={ShieldCheck} tone="brand" size="lg" sticker />
            <div className="flex-1">
              <h3 className="type-h3 mb-1 text-foreground vibrancy">Contrate com segurança</h3>
              <p className="type-body-sm max-w-xl text-secondary">
                Preço claro, pagamento seguro e acompanhamento durante todo o projeto. Você sabe o que contratou, em que etapa seu site está e quando vai receber.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {['Pagamento seguro', 'Preço fixo', 'Suporte WhatsApp'].map((label) => (
                <Sticker key={label} tone="ink" size="sm">
                  {label}
                </Sticker>
              ))}
            </div>
          </Card>
        </ScrollReveal>

        <div className="mt-12 flex justify-center">
          <Button size="lg" href="#sites" className="cta-glow">
            {CTA.verModelos}
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Comparacao
