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

/** Sidebar desktop em glass-2 (conteúdo rola por baixo), recolhível. */
export function Sidebar({ config, collapsed, onToggle }: Props) {
  return (
    <aside
      className={cn(
        'glass-2 fixed inset-y-0 left-0 z-(--z-nav) hidden flex-col rounded-none border-y-0 border-l-0 transition-[width] motion-smooth lg:flex',
        collapsed ? 'w-[4.5rem]' : 'w-64'
      )}
      aria-label="Menu lateral"
    >
      <div className={cn('flex h-16 shrink-0 items-center gap-3 border-b border-border px-4', collapsed && 'justify-center px-0')}>
        <Link href="/" className="press flex items-center gap-2.5" aria-label="Crably, página inicial">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand/25 bg-brand/15">
            <Image src="/images/icone-crably.png" alt="" width={22} height={22} className="rounded-md" />
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-none">
              <span className="block font-display text-base font-bold tracking-tight text-foreground">crably</span>
              {config.brandSub && <span className="type-label mt-1 block text-muted">{config.brandSub}</span>}
            </span>
          )}
        </Link>
      </div>

      <SidebarNav sections={config.sections} footerItems={config.footerItems} collapsed={collapsed} layoutScope="sidebar" />

      <div className={cn('flex items-center gap-2 border-t border-border px-3 py-2', collapsed ? 'flex-col' : 'justify-between')}>
        <ThemeToggle />
        <button
          type="button"
          onClick={onToggle}
          className="press flex h-9 w-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          aria-pressed={collapsed}
        >
          {collapsed ? <PanelLeftOpen size={17} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}
        </button>
      </div>

      <UserCard collapsed={collapsed} logoutHref={config.logoutHref} />
    </aside>
  )
}
