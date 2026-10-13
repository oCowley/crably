import Image from 'next/image'
import { Clock, Sparkles } from 'lucide-react'
import { HudFrame } from '@/components/ui/HudFrame'
import { Sticker } from '@/components/ui/Sticker'
import { cn } from '@/lib/cn'

interface Props {
  className?: string
}

/**
 * Visual do hero: o painel real do cliente dentro de uma janela glass, com
 * dois stickers "colados" (desconto e prazo) que tiram as stats da coluna de texto.
 * As imagens dark/light são trocadas pela classe .dark, sem JS nem flash.
 */
export function HeroVisual({ className }: Props) {
  const sizes = '(min-width: 1280px) 46vw, (min-width: 1024px) 50vw, 100vw'
  return (
    <div className={cn('relative', className)}>
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(var(--brand-rgb),0.14) 0%, transparent 65%)',
          filter: 'blur(32px)',
        }}
        aria-hidden="true"
      />

      <HudFrame
        title="Painel do cliente"
        url="app.crably.com.br/dashboard"
        glass
        className="relative shadow-glass-2"
        bodyClassName="relative aspect-[1241/820] bg-inset"
      >
        <Image
          src="/images/dashboard-dark.png"
          alt="Painel da Crably mostrando as etapas de um projeto de site em andamento"
          width={1241}
          height={820}
          quality={80}
          priority
          fetchPriority="high"
          sizes={sizes}
          className="hidden dark:block h-full w-full object-cover object-top"
        />
        <Image
          src="/images/dashboard-light.png"
          alt="Painel da Crably mostrando as etapas de um projeto de site em andamento"
          width={1281}
          height={844}
          quality={80}
          sizes={sizes}
          className="block dark:hidden h-full w-full object-cover object-top"
        />
      </HudFrame>

      <Sticker
        tone="sun"
        size="md"
        tilt={-2}
        icon={Sparkles}
        className="animate-sticker-in absolute -right-2 -top-4 sm:-right-5 sm:-top-5 lg:text-sm"
        style={{ animationDelay: '700ms' }}
      >
        <span className="sm:hidden">15% OFF</span>
        <span className="hidden sm:inline">15% OFF na 1ª compra</span>
      </Sticker>
      <Sticker
        tone="cobalt"
        size="md"
        tilt={2}
        icon={Clock}
        className="animate-sticker-in absolute -bottom-4 -left-2 sm:-bottom-5 sm:-left-5 lg:text-sm"
        style={{ animationDelay: '850ms' }}
      >
        <span className="sm:hidden">14 dias úteis</span>
        <span className="hidden sm:inline">Entrega em até 14 dias úteis</span>
      </Sticker>
    </div>
  )
}

export default HeroVisual
