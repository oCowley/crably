import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Sticker } from '@/components/ui/Sticker'
import { CTA } from '@/lib/cta'

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      <Header />
      <main id="main" className="flex flex-1 items-center justify-center px-6 pt-20">
        <div className="relative max-w-lg text-center">
          <div className="pointer-events-none absolute inset-0 -z-10 tech-grid tech-grid-fade" aria-hidden="true" />
          <Sticker tone="ink" size="md" tilt={-2} className="mb-6 font-display text-base">
            404
          </Sticker>
          <h1 className="type-h1 text-foreground">Página não encontrada</h1>
          <p className="type-body mt-4 text-secondary">O endereço pode ter mudado ou nunca existiu.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button href="/" size="lg">
              Voltar ao início
            </Button>
            <Button href="/products" size="lg" variant="outline">
              {CTA.verModelos}
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
