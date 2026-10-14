import { AlertCircle, CheckCircle2, Clock, type LucideIcon } from 'lucide-react'
import type { TicketPriority, TicketStatus } from './status-styles'

export type { TicketPriority, TicketStatus }
export type TicketCategory = 'problema_tecnico' | 'duvida' | 'pagamento' | 'entrega' | 'outro'

export interface Ticket {
  id: string
  subject: string
  description: string
  category: TicketCategory
  status: TicketStatus
  priority: TicketPriority
  orderId: string | null
  orderName: string | null
  userId?: string
  userName?: string
  userEmail?: string
  messageCount?: number
  date: Date
}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  aberto: 'Aberto',
  em_andamento: 'Em andamento',
  resolvido: 'Resolvido',
}

export const TICKET_STATUS_ICONS: Record<TicketStatus, LucideIcon> = {
  aberto: AlertCircle,
  em_andamento: Clock,
  resolvido: CheckCircle2,
}

export const TICKET_STATUS_HINT: Record<TicketStatus, string> = {
  aberto: 'Aguardando análise da equipe',
  em_andamento: 'Nossa equipe está trabalhando nisso',
  resolvido: 'Chamado encerrado',
}

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  alta: 'Alta',
  media: 'Média',
  baixa: 'Baixa',
}

export const CATEGORY_LABELS: Record<TicketCategory, string> = {
  problema_tecnico: 'Problema técnico',
  duvida: 'Dúvida',
  pagamento: 'Pagamento',
  entrega: 'Entrega e prazo',
  outro: 'Outro',
}
