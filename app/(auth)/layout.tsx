import Link from 'next/link'
import Image from 'next/image'
import { Check, Clock, Sparkles } from 'lucide-react'
import { HudFrame } from '@/components/ui/HudFrame'
import { Sticker } from '@/components/ui/Sticker'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { ToastProvider } from '@/components/ui/Toast'
import { DISCOUNT_PCT } from '@/lib/constants'

const BULLETS = ['Preço fixo, visível antes de contratar', 'Entrega em até 14 dias úteis', 'Suporte pelo WhatsApp durante o projeto']

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="grid min-h-screen bg-background lg:grid-cols-[46%_1fr]">
        <aside className="relative hidden overflow-hidden aurora-bg lg:flex lg:flex-col lg:justify-between lg:p-10" aria-label="Sobre a Crably">
          <div className="pointer-events-none absolute inset-0 tech-grid tech-grid-fade" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 noise-overlay" aria-hidden="true" />

          <Link href="/" className="press relative z-(--z-raised) flex w-fit items-center gap-2.5">
            <Image src="/images/icone-crably.png" alt="Crably" width={40} height={40} className="h-9 w-9 rounded-xl" />
            <span className="font-display text-2xl font-bold tracking-tight text-foreground">crably</span>
          </Link>

          <div className="relative z-(--z-raised) my-10">
            <div className="relative mx-auto max-w-md">
              <HudFrame title="Painel do cliente" url="app.crably.com.br/dashboard" glass bodyClassName="relative aspect-[1241/820] bg-inset">
                <Image src="/images/dashboard-dark.png" alt="" width={1241} height={820} quality={70} sizes="40vw" className="hidden dark:block h-full w-full object-cover object-top" />
                <Image src="/images/dashboard-light.png" alt="" width={1281} height={844} quality={70} sizes="40vw" className="block dark:hidden h-full w-full object-cover object-top" />
              </HudFrame>
              <Sticker tone="sun" size="sm" tilt={-2} icon={Sparkles} className="absolute -right-3 -top-3">
                {DISCOUNT_PCT}% OFF na 1ª compra
              </Sticker>
              <Sticker tone="cobalt" size="sm" tilt={2} icon={Clock} className="absolute -bottom-3 -left-3">
                Acompanhe cada etapa
              </Sticker>
            </div>
          </div>

          <div className="relative z-(--z-raised) max-w-md">
            <h2 className="type-h2 text-foreground">Seu site, do pedido à entrega, em um só painel.</h2>
            <ul className="mt-6 space-y-2.5">
              {BULLETS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-secondary">
                  <Check size={15} className="shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex min-h-screen flex-col">
          <header className="flex h-16 items-center justify-between px-6">
            <Link href="/" className="press flex items-center gap-2 lg:invisible">
              <Image src="/images/icone-crably.png" alt="Crably" width={32} height={32} className="rounded-lg" />
              <span className="font-display text-lg font-bold tracking-tight text-foreground">crably</span>
            </Link>
            <ThemeToggle />
          </header>
          <main className="flex flex-1 items-center justify-center px-6 py-10">{children}</main>
        </div>
      </div>
    </ToastProvider>
  )
}
