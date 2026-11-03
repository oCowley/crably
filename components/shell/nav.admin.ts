import { Briefcase, CalendarDays, Code2, Globe, LayoutDashboard, MessageSquare, Package, Settings, Star, Users } from 'lucide-react'
import type { ShellConfig } from './shell-config'

/* Labels e hrefs preservados. `roles` só filtra a navegação; o AuthGuard não muda (follow-up F1). */
export const adminNav: ShellConfig = {
  variant: 'admin',
  brandSub: 'Admin',
  sections: [
    {
      label: 'Principal',
      items: [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true, roles: ['admin'] },
        { href: '/admin/pedidos', label: 'Pedidos', icon: Package, roles: ['admin'] },
        { href: '/admin/templates', label: 'Sites', icon: Globe, roles: ['admin'] },
        { href: '/admin/clientes', label: 'Clientes', icon: Users, roles: ['admin'] },
      ],
    },
    {
      label: 'Suporte',
      items: [
        { href: '/admin/tickets', label: 'Tickets', icon: MessageSquare, roles: ['admin'] },
        { href: '/admin/avaliacoes', label: 'Avaliações', icon: Star, roles: ['admin'] },
        { href: '/admin/devs', label: 'Devs', icon: Code2, roles: ['admin'] },
        { href: '/admin/agendamentos', label: 'Agendamentos', icon: CalendarDays },
      ],
    },
    {
      label: 'Pessoal',
      items: [{ href: '/admin/meus-pedidos', label: 'Meus Pedidos', icon: Briefcase }],
    },
  ],
  footerItems: [{ href: '/admin/configuracoes', label: 'Configurações', icon: Settings }],
  storageKey: 'admin-sidebar-collapsed',
  logoutHref: '/login',
}
