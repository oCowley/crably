'use client'

import { CartProvider } from '@/contexts/CartContext'
import { AppShell } from '@/components/shell/AppShell'
import { customerNav } from '@/components/shell/nav.customer'
import { CartButton } from '@/components/dashboard/CartButton'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <AppShell config={customerNav} headerRight={<CartButton />}>
        {children}
      </AppShell>
    </CartProvider>
  )
}
