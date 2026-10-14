'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight, Menu } from 'lucide-react'
import type { ReactNode } from 'react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/cn'
import { useShellHeader } from './ShellHeaderContext'
import type { ShellConfig } from './shell-config'

interface Props {
  config: ShellConfig
  onMenuOpen: () => void
  right?: ReactNode
}

function sectionLabel(config: ShellConfig, pathname: string) {
  const all = [...config.sections.flatMap((s) => s.items), ...(config.footerItems ?? [])]
  const match = all.find((i) => (i.exact ? pathname === i.href : pathname.startsWith(i.href)))
  return match?.label ?? (config.variant === 'admin' ? 'Admin' : 'Minha área')
}

/** Barra superior em glass-1 com scroll-edge; mostra onde o usuário está. */
export function Header({ config, onMenuOpen, right }: Props) {
  const pathname = usePathname()
  const { crumbs } = useShellHeader()
  const label = sectionLabel(config, pathname)

  return (
    <header className="glass-1 scroll-edge sticky top-0 z-(--z-sticky) flex h-14 shrink-0 items-center gap-3 rounded-none border-x-0 border-t-0 px-4 lg:px-8">
      <button
        type="button"
        onClick={onMenuOpen}
        className="press -ml-2 flex h-9 w-9 items-center justify-center rounded-xl text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu size={20} aria-hidden="true" />
      </button>

      {/* No celular, com breadcrumb, só o último nível aparece. */}
      <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Você está em">
        <span className={cn('type-label truncate text-muted', crumbs.length > 0 && 'hidden sm:inline')}>{label}</span>
        {crumbs.map((c, i) => (
          <span key={c.label} className={cn('min-w-0 items-center gap-1.5', i < crumbs.length - 1 ? 'hidden sm:flex' : 'flex')}>
            <ChevronRight size={12} className={cn('shrink-0 text-faint', i === crumbs.length - 1 && 'hidden sm:block')} aria-hidden="true" />
            {c.href ? (
              <Link href={c.href} className="truncate text-secondary transition-colors hover:text-foreground">
                {c.label}
              </Link>
            ) : (
              <span className="truncate font-medium text-foreground">{c.label}</span>
            )}
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        {right}
        <span className="lg:hidden">
          <ThemeToggle />
        </span>
      </div>
    </header>
  )
}
