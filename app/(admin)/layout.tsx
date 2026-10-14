'use client'

import AuthGuard from '@/components/auth/AuthGuard'
import { AppShell } from '@/components/shell/AppShell'
import { adminNav } from '@/components/shell/nav.admin'
import { usePresence } from '@/hooks/usePresence'

function PresenceTracker() {
  usePresence()
  return null
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard allowedRoles={['admin', 'developer']}>
      <PresenceTracker />
      <AppShell config={adminNav}>{children}</AppShell>
    </AuthGuard>
  )
}
