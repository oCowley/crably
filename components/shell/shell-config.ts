import type { LucideIcon } from 'lucide-react'
import type { Role } from '@/types'

export interface ShellNavItem {
  href: string
  label: string
  icon: LucideIcon
  /** Ativo só com pathname idêntico (ex.: /admin). */
  exact?: boolean
  /** Quando presente, o item só aparece para estes papéis. */
  roles?: Role[]
}

export interface ShellNavSection {
  label?: string
  items: ShellNavItem[]
}

export interface ShellConfig {
  variant: 'customer' | 'admin'
  /** Sub-rótulo sob o wordmark (ex.: "Admin"). */
  brandSub?: string
  sections: ShellNavSection[]
  /** Itens fixos no rodapé da sidebar (ex.: Configurações). */
  footerItems?: ShellNavItem[]
  /** Chave do localStorage para o estado recolhido. */
  storageKey: string
  logoutHref: '/' | '/login'
}
