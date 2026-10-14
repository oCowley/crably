import { FolderOpen, LifeBuoy, Settings, ShoppingBag } from 'lucide-react'
import type { ShellConfig } from './shell-config'

export const customerNav: ShellConfig = {
  variant: 'customer',
  sections: [
    {
      items: [
        { href: '/dashboard/contratar', label: 'Contratar site', icon: ShoppingBag },
        { href: '/dashboard/projetos', label: 'Meus projetos', icon: FolderOpen },
        { href: '/dashboard/tickets', label: 'Suporte', icon: LifeBuoy },
        { href: '/dashboard/configuracoes', label: 'Configurações', icon: Settings },
      ],
    },
  ],
  storageKey: 'customer-sidebar-collapsed',
  logoutHref: '/',
}
