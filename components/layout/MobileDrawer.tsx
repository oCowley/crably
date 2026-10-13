'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { Button } from '@/components/ui/Button'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { CTA } from '@/lib/cta'
import { cn } from '@/lib/cn'

interface Props {
  open: boolean
  onClose: () => void
  links: { href: string; label: string }[]
}

/**
 * Drawer de navegação mobile. Sem motion (o Header está em todas as rotas):
 * entrada/saída via @starting-style + transition-behavior: allow-discrete.
 * Focus trap, Escape, scroll lock e retorno de foco vêm do useDialogBehavior.
 */
export function MobileDrawer({ open, onClose, links }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useDialogBehavior({ open, onClose, containerRef: ref })

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      tabIndex={-1}
      data-open={open || undefined}
      aria-hidden={!open}
      className={cn(
        'md:hidden fixed inset-0 z-(--z-nav) flex flex-col pt-28 px-8 pb-10 glass-2 rounded-none border-0 outline-none',
        'invisible pointer-events-none opacity-0 translate-y-2',
        'data-open:visible data-open:pointer-events-auto data-open:opacity-100 data-open:translate-y-0',
        'transition-[opacity,translate,visibility] motion-smooth'
      )}
    >
      <nav className="flex flex-col gap-5" aria-label="Navegação mobile">
        {links.map(({ href, label }, i) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            className={cn(
              'press font-display font-bold text-3xl text-foreground hover:text-brand transition-colors',
              open && 'animate-fade-up'
            )}
            style={{ animationDelay: `${80 + i * 60}ms` }}
          >
            {label}
          </Link>
        ))}
        <Link
          href="/login"
          onClick={onClose}
          className={cn('press font-display font-bold text-3xl text-secondary hover:text-brand transition-colors', open && 'animate-fade-up')}
          style={{ animationDelay: `${80 + links.length * 60}ms` }}
        >
          Entrar
        </Link>
      </nav>

      <div className={cn('mt-auto flex flex-col gap-4', open && 'animate-fade-up')} style={{ animationDelay: '420ms' }}>
        <div className="flex items-center justify-between">
          <span className="type-label text-muted">Tema</span>
          <ThemeToggle />
        </div>
        <Button size="lg" href="/login?mode=register" onClick={onClose} className="w-full cta-glow">
          {CTA.comecar}
        </Button>
      </div>
    </div>
  )
}

export default MobileDrawer
