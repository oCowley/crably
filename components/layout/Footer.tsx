import Link from 'next/link'
import Image from 'next/image'
import { Mail, Phone } from 'lucide-react'

/* lucide não distribui ícones de marca; os dois paths abaixo já existiam no repo. */
function InstagramIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '@/lib/constants'

const NAV = [
  { href: '/#sites', label: 'Modelos de site' },
  { href: '/products', label: 'Catálogo completo' },
  { href: '/#como-funciona', label: 'Como funciona' },
  { href: '/#vantagens', label: 'Por que a Crably' },
  { href: '/#comparacao', label: 'Comparação' },
  { href: '/#avaliacoes', label: 'Avaliações' },
  { href: '/#sobre', label: 'Quem somos' },
]

const ACCESS = [
  { href: '/login', label: 'Entrar' },
  { href: '/login?mode=register', label: 'Criar conta' },
  { href: '/dashboard', label: 'Minha área' },
]

export default function Footer() {
  return (
    <footer className="relative bg-background overflow-hidden">
      <div className="hairline-glow" />

      <div className="relative z-(--z-raised) mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="flex shrink-0 flex-col gap-3">
            <div className="flex items-center gap-3">
              <Image src="/images/icone-crably.png" alt="Crably" width={80} height={80} className="h-14 w-14 object-contain" />
              <span className="font-display text-3xl font-bold tracking-tight text-foreground">crably</span>
            </div>
            <p className="type-small max-w-[240px] text-muted">Sites profissionais com preço fixo e prazo definido.</p>
            <div className="flex items-center gap-2">
              <a
                href="https://www.instagram.com/crably.com.br/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da Crably"
                className="press flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-brand/30 hover:text-brand-ink"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://linkedin.com/company/crably"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn da Crably"
                className="press flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-brand/30 hover:text-brand-ink"
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-12 gap-y-6">
            <div className="flex flex-col gap-2">
              <p className="type-label mb-1 text-muted">Navegação</p>
              {NAV.map(({ href, label }) => (
                <Link key={href} href={href} className="text-xs text-muted transition-colors hover:text-foreground">
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <p className="type-label mb-1 text-muted">Acesso</p>
              {ACCESS.map(({ href, label }) => (
                <Link key={href} href={href} className="text-xs text-muted transition-colors hover:text-foreground">
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              <p className="type-label mb-1 text-muted">Contato</p>
              <a href="mailto:contato@crably.com.br" className="flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground">
                <Mail size={11} className="shrink-0" aria-hidden="true" />
                contato@crably.com.br
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground"
              >
                <Phone size={11} className="shrink-0" aria-hidden="true" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-5 sm:flex-row">
          <p className="type-label text-muted">© {new Date().getFullYear()} Crably. Feito no Brasil.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacidade" className="text-[11px] text-muted transition-colors hover:text-foreground">
              Privacidade
            </Link>
            <Link href="/termos" className="text-[11px] text-muted transition-colors hover:text-foreground">
              Termos
            </Link>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-[0.28em] left-1/2 -translate-x-1/2 font-display font-bold leading-none tracking-tight whitespace-nowrap text-[26vw] md:text-[19vw]"
        style={{
          color: 'transparent',
          WebkitTextStroke: '1px var(--border-color)',
          maskImage: 'linear-gradient(black, transparent 85%)',
          WebkitMaskImage: 'linear-gradient(black, transparent 85%)',
        }}
      >
        crably
      </div>
    </footer>
  )
}
