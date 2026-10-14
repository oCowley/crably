import { Clock, Sparkles } from 'lucide-react'
import { HudFrame } from '@/components/ui/HudFrame'
import { Sticker } from '@/components/ui/Sticker'
import { CrmDashboard } from './crm/CrmDashboard'

interface Props {
  className?: string
}

/**
 * Visual do hero: um dashboard financeiro de CRM fictício, interativo, numa
 * janela de 2px com cantoneiras laranja e dois stickers "colados". A moldura
 * segue o site; o dashboard tem visual próprio, como o produto de um cliente.
 */
export function HeroVisual({ className }: Props) {
  return (
    <figure className={className}>
      {/* Stickers ancorados na moldura e colados por fora das bordas: não cobrem a URL, o dashboard nem a legenda. */}
      <div className="relative">
        <div className="corner-frame" style={{ '--corner-color': 'var(--brand)', '--corner-size': '26px' } as React.CSSProperties}>
          <HudFrame title="Demo interativa" url="exemplo.crably.com.br/crm" className="shadow-panel" bodyClassName="relative">
            <CrmDashboard />
          </HudFrame>
        </div>

        <Sticker
          tone="brand"
          size="md"
          tilt={-2}
          icon={Sparkles}
          className="animate-sticker-in absolute -right-2 -top-8 sm:-right-5 lg:text-sm"
          style={{ animationDelay: '750ms' }}
        >
          <span className="sm:hidden">15% OFF</span>
          <span className="hidden sm:inline">15% OFF na 1ª compra</span>
        </Sticker>
        <Sticker
          tone="surface"
          size="md"
          tilt={2}
          icon={Clock}
          className="animate-sticker-in absolute -bottom-7 left-3 sm:-left-4 lg:text-sm"
          style={{ animationDelay: '900ms' }}
        >
          <span className="sm:hidden">14 dias úteis</span>
          <span className="hidden sm:inline">Entrega em até 14 dias úteis</span>
        </Sticker>
      </div>

      <figcaption className="type-label mt-11 text-muted">fig. 01: dashboard financeiro de exemplo, dados fictícios. Troque o período, clique nos indicadores e no funil.</figcaption>
    </figure>
  )
}

export default HeroVisual
