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

/** Barra superior sólida com 2px de tinta embaixo; mostra onde o usuário está. */
export function Header({ config, onMenuOpen, right }: Props) {
  const pathname = usePathname()
  const { crumbs } = useShellHeader()
  const label = sectionLabel(config, pathname)

  return (
    <header className="bar sticky top-0 z-(--z-sticky) flex h-14 shrink-0 items-center gap-3 px-4 lg:px-8">
      <button
        type="button"
        onClick={onMenuOpen}
        className="press -ml-2 flex h-9 w-9 items-center justify-center border-2 border-ink text-foreground transition-colors hover:bg-ink hover:text-background lg:hidden"
        aria-label="Abrir menu"
      >
        <Menu size={18} strokeWidth={2.5} aria-hidden="true" />
      </button>

      {/* No celular, com breadcrumb, só o último nível aparece. */}
      <nav className="flex min-w-0 items-center gap-2 text-sm" aria-label="Você está em">
        <span className={cn('type-label truncate text-muted', crumbs.length > 0 && 'hidden sm:inline')}>{label}</span>
        {crumbs.map((c, i) => (
          <span key={c.label} className={cn('min-w-0 items-center gap-2', i < crumbs.length - 1 ? 'hidden sm:flex' : 'flex')}>
            <ChevronRight size={12} strokeWidth={3} className={cn('shrink-0 text-brand', i === crumbs.length - 1 && 'hidden sm:block')} aria-hidden="true" />
            {c.href ? (
              <Link href={c.href} className="underline-sweep truncate font-semibold text-secondary transition-colors hover:text-foreground">
                {c.label}
              </Link>
            ) : (
              <span className="truncate font-bold text-foreground">{c.label}</span>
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
