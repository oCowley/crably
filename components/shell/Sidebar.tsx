'use client'

import Image from 'next/image'
import Link from 'next/link'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/cn'
import { SidebarNav } from './SidebarNav'
import { UserCard } from './UserCard'
import type { ShellConfig } from './shell-config'

interface Props {
  config: ShellConfig
  collapsed: boolean
  onToggle: () => void
}

/** Sidebar desktop: sólida, 2px de tinta à direita, recolhível. */
export function Sidebar({ config, collapsed, onToggle }: Props) {
  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-(--z-nav) hidden flex-col border-r-2 border-ink bg-background transition-[width] motion-smooth lg:flex',
        collapsed ? 'w-[4.5rem]' : 'w-64'
      )}
      aria-label="Menu lateral"
    >
      <div className={cn('flex h-16 shrink-0 items-center gap-3 border-b-2 border-ink px-4', collapsed && 'justify-center px-0')}>
        <Link href="/" className="press flex items-center gap-2.5" aria-label="Crably, página inicial">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink bg-brand shadow-sticker-sm">
            <Image src="/images/icone-crably.png" alt="" width={22} height={22} />
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-none">
              <span className="block font-display text-lg font-bold tracking-tight text-foreground">crably</span>
              {config.brandSub && <span className="type-label mt-1 block text-brand-ink">{config.brandSub}</span>}
            </span>
          )}
        </Link>
      </div>

      <SidebarNav sections={config.sections} footerItems={config.footerItems} collapsed={collapsed} layoutScope="sidebar" />

      <div className={cn('flex items-center gap-2 border-t-2 border-ink px-3 py-3', collapsed ? 'flex-col' : 'justify-between')}>
        <ThemeToggle />
        <button
          type="button"
          onClick={onToggle}
          className="press flex h-9 w-9 items-center justify-center border-2 border-transparent text-muted transition-colors hover:border-ink hover:text-foreground"
          aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          aria-pressed={collapsed}
        >
          {collapsed ? <PanelLeftOpen size={17} strokeWidth={2.5} aria-hidden="true" /> : <PanelLeftClose size={17} strokeWidth={2.5} aria-hidden="true" />}
        </button>
      </div>

      <UserCard collapsed={collapsed} logoutHref={config.logoutHref} />
    </aside>
  )
}
