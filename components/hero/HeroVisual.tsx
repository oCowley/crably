import Image from 'next/image'
import { Clock, Sparkles } from 'lucide-react'
import { HudFrame } from '@/components/ui/HudFrame'
import { Sticker } from '@/components/ui/Sticker'
import { cn } from '@/lib/cn'

interface Props {
  className?: string
}

/**
 * Visual do hero: o painel real do cliente numa janela de 2px com cantoneiras
 * laranja e dois stickers "colados" (desconto e prazo). As imagens dark/light
 * são trocadas pela classe .dark, sem JS nem flash.
 */
export function HeroVisual({ className }: Props) {
  const sizes = '(min-width: 1280px) 56vw, (min-width: 1024px) 60vw, 100vw'
  return (
    <figure className={cn('relative', className)}>
      <div className="corner-frame" style={{ '--corner-color': 'var(--brand)', '--corner-size': '26px' } as React.CSSProperties}>
        <HudFrame title="Painel do cliente" url="app.crably.com.br/dashboard" className="shadow-panel" bodyClassName="relative aspect-[8/5] bg-inset">
          <Image
            src="/images/dashboard-dark.png"
            alt="Painel da Crably mostrando as etapas de um projeto de site em andamento"
            width={1600}
            height={1000}
            quality={80}
            priority
            fetchPriority="high"
            sizes={sizes}
            className="hidden h-full w-full object-cover object-top dark:block"
          />
          <Image
            src="/images/dashboard-light.png"
            alt="Painel da Crably mostrando as etapas de um projeto de site em andamento"
            width={1600}
            height={1000}
            quality={80}
            sizes={sizes}
            className="block h-full w-full object-cover object-top dark:hidden"
          />
        </HudFrame>
      </div>

      <Sticker
        tone="brand"
        size="md"
        tilt={-2}
        icon={Sparkles}
        className="animate-sticker-in absolute -right-2 -top-4 sm:-right-5 sm:-top-5 lg:text-sm"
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
        className="animate-sticker-in absolute -bottom-4 left-3 sm:-bottom-5 sm:-left-4 lg:text-sm"
        style={{ animationDelay: '900ms' }}
      >
        <span className="sm:hidden">14 dias úteis</span>
        <span className="hidden sm:inline">Entrega em até 14 dias úteis</span>
      </Sticker>

      <figcaption className="type-label mt-9 text-muted">fig. 01: o painel que o cliente usa para acompanhar o projeto</figcaption>
    </figure>
  )
}

export default HeroVisual
