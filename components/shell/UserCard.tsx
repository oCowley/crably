'use client'

import { LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Avatar } from '@/components/ui/Avatar'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/cn'

const ROLE_LABEL = { customer: 'Cliente', admin: 'Administrador', developer: 'Desenvolvedor' } as const

interface Props {
  collapsed?: boolean
  logoutHref: '/' | '/login'
}

/** Usuário + sair. Desenvolvedores mostram presença (o layout admin publica em `presence`). */
export function UserCard({ collapsed = false, logoutHref }: Props) {
  const { user, profile, logout } = useAuth()
  const router = useRouter()
  const name = profile?.name || user?.email || 'Conta'
  const isDev = profile?.role === 'developer'

  async function handleLogout() {
    await logout()
    router.push(logoutHref)
  }

  return (
    <div className={cn('flex flex-col gap-1 border-t border-border p-3', collapsed && 'items-center')}>
      <div className={cn('flex items-center gap-3 rounded-xl px-2 py-2', collapsed && 'px-0')} title={collapsed ? name : undefined}>
        <Avatar name={name} src={user?.photoURL} size="sm" status={isDev ? 'online' : undefined} />
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold leading-tight text-foreground">{profile?.name?.split(' ')[0] ?? name}</p>
            <p className="truncate text-[11px] text-muted">{profile ? ROLE_LABEL[profile.role] : user?.email}</p>
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={handleLogout}
        title={collapsed ? 'Sair' : undefined}
        className={cn(
          'press flex h-9 items-center gap-3 rounded-xl px-3 text-sm text-muted transition-colors hover:bg-danger/10 hover:text-danger',
          collapsed && 'w-9 justify-center px-0'
        )}
      >
        <LogOut size={16} className="shrink-0" aria-hidden="true" />
        {!collapsed && 'Sair da conta'}
      </button>
    </div>
  )
}
