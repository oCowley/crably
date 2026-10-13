'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { MobileDrawer } from './MobileDrawer'
import { CTA } from '@/lib/cta'
import { cn } from '@/lib/cn'

const NAV_LINKS = [
  { href: '/#sites', label: 'Modelos' },
  { href: '/#como-funciona', label: 'Como funciona' },
  { href: '/#comparacao', label: 'Comparação' },
  { href: '/#faq', label: 'FAQ' },
]

/**
 * Header público. A barra vira uma cápsula glass-1 quando a sentinela do topo
 * sai da viewport (IntersectionObserver, sem listener de scroll).
 */
export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), { threshold: 0 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-(--z-skip) focus:px-4 focus:py-2 focus:rounded-xl focus:bg-brand focus:text-on-brand focus:text-sm focus:font-semibold"
      >
        Pular para o conteúdo
      </a>

      {/* Sentinela: 24px no topo do documento. Some = header colapsa em cápsula. */}
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-6" />

      <header className="fixed top-0 left-0 right-0 z-(--z-header)">
        <div
          className={cn(
            'mx-auto flex items-center justify-between px-5 transition-[max-width,height,margin,border-radius,background-color,box-shadow,border-color] motion-smooth',
            scrolled
              ? 'max-w-5xl mt-3 h-14 rounded-full glass-1'
              : 'max-w-7xl mt-0 h-20 rounded-none bg-transparent border border-transparent'
          )}
        >
          <Link href="/" className="press flex items-center gap-2.5 shrink-0">
            <Image
              src="/images/icone-crably.png"
              alt="Crably"
              width={64}
              height={64}
              className={cn('rounded-xl transition-[width,height] motion-smooth', scrolled ? 'w-8 h-8' : 'w-9 h-9 lg:w-10 lg:h-10')}
            />
            <span
              className={cn(
                'font-display font-bold text-foreground tracking-tight transition-[font-size] motion-smooth',
                scrolled ? 'text-xl' : 'text-2xl'
              )}
            >
              crably
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Navegação principal">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="press rounded-full px-3.5 py-1.5 text-sm text-secondary transition-colors duration-200 hover:bg-foreground/5 hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ThemeToggle />
            <Link href="/login" className="press rounded-full px-3 py-1.5 text-sm text-secondary hover:text-foreground transition-colors">
              Entrar
            </Link>
            <Button size="sm" href="/login?mode=register">
              {CTA.comecar}
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="press md:hidden relative z-(--z-nav) flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-xl text-foreground"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className={cn('block h-0.5 w-5 rounded-full bg-current transition-transform motion-snappy', menuOpen && 'translate-y-1 rotate-45')} />
            <span className={cn('block h-0.5 w-5 rounded-full bg-current transition-transform motion-snappy', menuOpen && '-translate-y-1 -rotate-45')} />
          </button>
        </div>
      </header>

      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} links={NAV_LINKS} />
    </>
  )
}
