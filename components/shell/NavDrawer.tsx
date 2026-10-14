'use client'

import Image from 'next/image'
import { Sheet } from '@/components/ui/Sheet'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { SidebarNav } from './SidebarNav'
import { UserCard } from './UserCard'
import type { ShellConfig } from './shell-config'

interface Props {
  config: ShellConfig
  open: boolean
  onClose: () => void
}

/** Drawer de navegação mobile (Sheet pela esquerda, arrastável para fechar). */
export function NavDrawer({ config, open, onClose }: Props) {
  return (
    <Sheet open={open} onClose={onClose} side="left" size="sm" flush panelClassName="max-w-[18rem]">
      <div className="flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border px-4">
          <Image src="/images/icone-crably.png" alt="" width={28} height={28} className="rounded-lg" />
          <span className="font-display text-base font-bold tracking-tight text-foreground">crably</span>
          {config.brandSub && <span className="type-label text-muted">{config.brandSub}</span>}
          <span className="ml-auto">
            <ThemeToggle />
          </span>
        </div>
        <SidebarNav sections={config.sections} footerItems={config.footerItems} layoutScope="drawer" onNavigate={onClose} />
        <UserCard logoutHref={config.logoutHref} />
      </div>
    </Sheet>
  )
}
