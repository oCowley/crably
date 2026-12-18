import type { OrderGroup } from '@/lib/order-status'
import type { PaymentStatus, ProjectStage, ProjectStatus } from '@/types'

/** Linha de pedido na área admin (já com nomes resolvidos). */
export interface AdminOrderRow {
  id: string
  userId: string
  productId: string
  assignedDevId: string | null
  customer: string
  email: string
  product: string
  status: ProjectStatus
  payment: PaymentStatus
  group: OrderGroup
  cancelled: boolean
  devName: string | null
  date: Date
  /** Em reais. */
  price: number
  businessName: string
  adminNotes: string
  deployUrl: string | null
  projectStage: ProjectStage
}

export interface DevOption {
  id: string
  name: string
}

export interface Reference {
  title: string
  url: string
}

/** Produto como o admin vê: campos obrigatórios + contagem de vendas. */
export interface ProductWithStats {
  id: string
  name: string
  slug: string
  /** Em centavos. */
  price: number
  description: string
  images: string[]
  references: Reference[]
  sales: number
}
