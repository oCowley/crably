'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import * as m from 'motion/react-m'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import type { ShellNavItem, ShellNavSection } from './shell-config'

interface Props {
  sections: ShellNavSection[]
  footerItems?: ShellNavItem[]
  collapsed?: boolean
  /** Prefixo do layoutId (sidebar e drawer não podem compartilhar). */
  layoutScope: string
  onNavigate?: () => void
}

function isActive(pathname: string, item: ShellNavItem) {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href)
}

/** Navegação do shell: pill ativo deslizante (layoutId) e filtro por papel. */
export function SidebarNav({ sections, footerItems, collapsed = false, layoutScope, onNavigate }: Props) {
  const pathname = usePathname()
  const { profile } = useAuth()
  const role = profile?.role

  const visible = (items: ShellNavItem[]) => items.filter((i) => !i.roles || !role || i.roles.includes(role))

  const renderItem = (item: ShellNavItem) => {
    const active = isActive(pathname, item)
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        title={collapsed ? item.label : undefined}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'press relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors',
          collapsed && 'justify-center px-0',
          active ? 'font-semibold text-brand-ink' : 'text-secondary hover:bg-foreground/5 hover:text-foreground'
        )}
      >
        {active && (
          <m.span
            layoutId={`${layoutScope}-active`}
            className="absolute inset-0 rounded-xl border border-brand/20 bg-brand/10"
            transition={springs.snappy}
            aria-hidden="true"
          />
        )}
        <item.icon size={18} className="relative shrink-0" aria-hidden="true" />
        {!collapsed && <span className="relative truncate">{item.label}</span>}
      </Link>
    )
  }

  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4" aria-label="Navegação">
      {sections.map((section, i) => {
        const items = visible(section.items)
        if (items.length === 0) return null
        return (
          <div key={section.label ?? i} className="flex flex-col gap-0.5">
            {section.label && !collapsed && <p className="type-label mb-1.5 px-3 text-muted">{section.label}</p>}
            {items.map(renderItem)}
          </div>
        )
      })}
      {footerItems && visible(footerItems).length > 0 && (
        <div className="mt-auto flex flex-col gap-0.5 border-t border-border pt-4">{visible(footerItems).map(renderItem)}</div>
      )}
    </nav>
  )
}
