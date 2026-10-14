import Link from 'next/link'
import Image from 'next/image'
import { Mail, Phone } from 'lucide-react'
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '@/lib/constants'

/* lucide não distribui ícones de marca; os dois paths abaixo já existiam no repo. */
function InstagramIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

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

const social = 'press flex h-9 w-9 items-center justify-center border-2 border-ink bg-surface text-foreground shadow-sticker-sm transition-colors hover:bg-brand hover:text-on-brand'
const link = 'underline-sweep w-fit text-sm font-medium text-secondary transition-colors hover:text-foreground'

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-2 border-ink bg-background">
      <div className="relative z-(--z-raised) mx-auto max-w-7xl px-6 pt-14">
        <div className="grid grid-cols-1 gap-12 pb-14 lg:grid-cols-[1.1fr_2fr]">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-brand shadow-sticker-sm">
                <Image src="/images/icone-crably.png" alt="" width={64} height={64} className="h-7 w-7" />
              </span>
              <span className="font-display text-3xl font-bold tracking-tight text-foreground">crably</span>
            </div>
            <p className="type-body-sm max-w-[260px] text-secondary">Sites profissionais com preço fixo e prazo definido. Uma software house pequena, direta e sem orçamento surpresa.</p>
            <div className="flex items-center gap-2">
              <a href="https://www.instagram.com/crably.com.br/" target="_blank" rel="noopener noreferrer" aria-label="Instagram da Crably" className={social}>
                <InstagramIcon />
              </a>
              <a href="https://linkedin.com/company/crably" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn da Crably" className={social}>
                <LinkedinIcon />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            <div className="flex flex-col gap-2.5">
              <p className="eyebrow mb-2">Navegação</p>
              {NAV.map(({ href, label }) => (
                <Link key={href} href={href} className={link}>
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <p className="eyebrow mb-2">Acesso</p>
              {ACCESS.map(({ href, label }) => (
                <Link key={href} href={href} className={link}>
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <p className="eyebrow mb-2">Contato</p>
              <a href="mailto:contato@crably.com.br" className={`${link} flex items-center gap-2`}>
                <Mail size={13} strokeWidth={2.5} className="shrink-0 text-brand" aria-hidden="true" />
                contato@crably.com.br
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`${link} flex items-center gap-2`}>
                <Phone size={13} strokeWidth={2.5} className="shrink-0 text-brand" aria-hidden="true" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de status: mono, células separadas por tinta */}
      <div className="relative z-(--z-raised) border-t-2 border-ink">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x-2 divide-ink border-x-2 border-ink sm:grid-cols-4">
          <p className="type-label px-5 py-4 text-muted">© {new Date().getFullYear()} Crably</p>
          <p className="type-label px-5 py-4 text-muted">Feito no Brasil</p>
          <Link href="/privacidade" className="type-label px-5 py-4 text-muted transition-colors hover:bg-ink hover:text-background">
            Privacidade
          </Link>
          <Link href="/termos" className="type-label px-5 py-4 text-muted transition-colors hover:bg-ink hover:text-background">
            Termos
          </Link>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.3em] left-1/2 -z-0 -translate-x-1/2 select-none whitespace-nowrap font-display text-[26vw] font-bold leading-none tracking-tight md:text-[19vw]"
        style={{
          color: 'transparent',
          WebkitTextStroke: '2px var(--border-subtle)',
          maskImage: 'linear-gradient(black, transparent 80%)',
          WebkitMaskImage: 'linear-gradient(black, transparent 80%)',
        }}
      >
        crably
      </div>
    </footer>
  )
}
