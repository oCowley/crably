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
        <aside className="relative hidden overflow-hidden border-r-2 border-ink lg:flex lg:flex-col lg:justify-between lg:p-10" aria-label="Sobre a Crably">
          <div className="pointer-events-none absolute inset-0 tech-grid" aria-hidden="true" />

          <Link href="/" className="press relative z-(--z-raised) flex w-fit items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-brand shadow-sticker-sm">
              <Image src="/images/icone-crably.png" alt="" width={40} height={40} className="h-6 w-6" />
            </span>
            <span className="font-display text-2xl font-bold tracking-tight text-foreground">crably</span>
          </Link>

          <div className="relative z-(--z-raised) my-10">
            <div className="relative mx-auto max-w-md">
              <div className="corner-frame" style={{ '--corner-color': 'var(--brand)', '--corner-size': '22px' } as React.CSSProperties}>
                <HudFrame title="Painel do cliente" url="app.crably.com.br/dashboard" className="shadow-panel" bodyClassName="relative aspect-[8/5] bg-inset">
                  <Image src="/images/dashboard-dark.png" alt="" width={1600} height={1000} quality={70} sizes="40vw" className="hidden h-full w-full object-cover object-top dark:block" />
                  <Image src="/images/dashboard-light.png" alt="" width={1600} height={1000} quality={70} sizes="40vw" className="block h-full w-full object-cover object-top dark:hidden" />
                </HudFrame>
              </div>
              <Sticker tone="brand" size="sm" tilt={-2} icon={Sparkles} className="absolute -right-3 -top-3">
                {DISCOUNT_PCT}% OFF na 1ª compra
              </Sticker>
              <Sticker tone="surface" size="sm" tilt={2} icon={Clock} className="absolute -bottom-3 -left-3">
                Acompanhe cada etapa
              </Sticker>
            </div>
          </div>

          <div className="relative z-(--z-raised) max-w-md">
            <h2 className="type-h2 text-foreground">Seu site, do pedido à entrega, em um só painel.</h2>
            <ul className="mt-6 space-y-2.5">
              {BULLETS.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-secondary">
                  <Check size={15} strokeWidth={3} className="shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex min-h-screen flex-col">
          <header className="flex h-16 items-center justify-between border-b-2 border-ink px-6 lg:border-0">
            <Link href="/" className="press flex items-center gap-2.5 lg:invisible">
              <span className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-brand">
                <Image src="/images/icone-crably.png" alt="" width={32} height={32} className="h-5 w-5" />
              </span>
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
