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
 * Header público. Transparente no topo; ao rolar vira uma barra sólida com
 * 2px de tinta embaixo (sentinela com IntersectionObserver, sem scroll listener).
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
        className="sticker sticker-brand sticker-md sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-(--z-skip)"
      >
        Pular para o conteúdo
      </a>

      {/* Sentinela: 24px no topo do documento. Some = header vira barra. */}
      <div ref={sentinel} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-6" />

      <header className="fixed inset-x-0 top-0 z-(--z-header)">
        <div className={cn('transition-[background-color,border-color] motion-smooth', scrolled ? 'bar' : 'border-b-2 border-transparent bg-transparent')}>
          <div className={cn('mx-auto flex max-w-7xl items-center justify-between px-5 transition-[height] motion-smooth', scrolled ? 'h-16' : 'h-20')}>
            <Link href="/" className="press flex shrink-0 items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center border-2 border-ink bg-brand shadow-sticker-sm">
                <Image src="/images/icone-crably.png" alt="" width={48} height={48} className="h-6 w-6" />
              </span>
              <span className="font-display text-2xl font-bold tracking-tight text-foreground">crably</span>
            </Link>

            <nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">
              {NAV_LINKS.map(({ href, label }) => (
                <Link key={href} href={href} className="underline-sweep py-1 font-mono text-xs font-semibold uppercase tracking-label text-secondary transition-colors hover:text-foreground">
                  {label}
                </Link>
              ))}
            </nav>

            <div className="hidden shrink-0 items-center gap-4 md:flex">
              <ThemeToggle />
              <Link href="/login" className="underline-sweep py-1 font-mono text-xs font-semibold uppercase tracking-label text-secondary transition-colors hover:text-foreground">
                Entrar
              </Link>
              <Button size="sm" href="/login?mode=register">
                {CTA.comecar}
              </Button>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="press relative z-(--z-nav) flex h-10 w-10 flex-col items-center justify-center gap-1.5 border-2 border-ink bg-surface text-foreground md:hidden"
              aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <span className={cn('block h-0.5 w-5 bg-current transition-transform motion-snappy', menuOpen && 'translate-y-1 rotate-45')} />
              <span className={cn('block h-0.5 w-5 bg-current transition-transform motion-snappy', menuOpen && '-translate-y-1 -rotate-45')} />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} links={NAV_LINKS} />
    </>
  )
}
