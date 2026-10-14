'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { MotionIsland } from '@/components/motion/MotionIsland'
import { SpotlightTracker } from '@/components/motion/SpotlightTracker'
import { ToastProvider } from '@/components/ui/Toast'
import { Header } from './Header'
import { NavDrawer } from './NavDrawer'
import { ShellHeaderProvider } from './ShellHeaderContext'
import { Sidebar } from './Sidebar'
import { useSidebarCollapsed } from './useSidebarCollapsed'
import type { ShellConfig } from './shell-config'

interface Props {
  config: ShellConfig
  /** Slot à direita do header (ex.: carrinho do cliente). */
  headerRight?: ReactNode
  children: ReactNode
}

/**
 * Shell único das áreas logadas (cliente e admin): sidebar glass-2 recolhível,
 * header glass-1, drawer mobile e providers de toast/motion/spotlight.
 */
export function AppShell({ config, headerRight, children }: Props) {
  const [collapsed, toggle] = useSidebarCollapsed(config.storageKey)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const pathname = usePathname()

  /* Fecha o drawer ao navegar: ajuste de estado durante o render, sem efeito. */
  const [prevPathname, setPrevPathname] = useState(pathname)
  if (pathname !== prevPathname) {
    setPrevPathname(pathname)
    setDrawerOpen(false)
  }

  return (
    <ToastProvider>
      <MotionIsland>
        <ShellHeaderProvider>
          <SpotlightTracker />
          <div className="min-h-screen bg-background" style={{ '--sidebar-w': collapsed ? '4.5rem' : '16rem' } as CSSProperties}>
            <Sidebar config={config} collapsed={collapsed} onToggle={toggle} />
            <NavDrawer config={config} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
            <div className="flex min-h-screen flex-col transition-[padding] motion-smooth lg:pl-(--sidebar-w)">
              <Header config={config} onMenuOpen={() => setDrawerOpen(true)} right={headerRight} />
              <main className="mx-auto w-full max-w-[1400px] flex-1 p-5 lg:p-8">{children}</main>
            </div>
          </div>
        </ShellHeaderProvider>
      </MotionIsland>
    </ToastProvider>
  )
}

export default AppShell
