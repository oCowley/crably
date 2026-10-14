import { BarChart3, Package, Settings, ShoppingCart, Users, type LucideIcon } from 'lucide-react'

export type Period = '7d' | '30d' | '90d'
export type OrderStatus = 'Pago' | 'Pendente' | 'Cancelado'

export interface Kpi {
  label: string
  value: string
  delta: number
  spark: number[]
}

export interface Point {
  label: string
  value: number
}

export interface Order {
  id: string
  customer: string
  product: string
  value: number
  status: OrderStatus
}

export const NAV: { key: string; label: string; icon: LucideIcon }[] = [
  { key: 'overview', label: 'Visão geral', icon: BarChart3 },
  { key: 'orders', label: 'Pedidos', icon: ShoppingCart },
  { key: 'customers', label: 'Clientes', icon: Users },
  { key: 'products', label: 'Produtos', icon: Package },
  { key: 'settings', label: 'Configurações', icon: Settings },
]

export const PERIODS: { key: Period; label: string }[] = [
  { key: '7d', label: '7 dias' },
  { key: '30d', label: '30 dias' },
  { key: '90d', label: '90 dias' },
]

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const formatBRL = (v: number) => brl.format(v)
export const formatCompact = (v: number) => (v >= 1000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : brl.format(v))

const series = (labels: string[], values: number[]): Point[] => labels.map((label, i) => ({ label, value: values[i] }))

export const DATA: Record<Period, { kpis: Kpi[]; series: Point[] }> = {
  '7d': {
    kpis: [
      { label: 'Receita', value: formatBRL(18420), delta: 8.3, spark: [1.8, 2.4, 2.1, 2.9, 2.6, 3.2, 3.4] },
      { label: 'Pedidos', value: '142', delta: 5.1, spark: [14, 19, 17, 22, 20, 25, 25] },
      { label: 'Ticket médio', value: formatBRL(129.7), delta: -1.2, spark: [131, 128, 126, 132, 130, 129, 127] },
    ],
    series: series(['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex'], [1820, 2410, 2080, 2930, 2610, 3180, 3420, 2050, 2390, 2740, 3010, 3290]),
  },
  '30d': {
    kpis: [
      { label: 'Receita', value: formatBRL(74310), delta: 12.6, spark: [12, 15, 14, 19, 18, 22, 24] },
      { label: 'Pedidos', value: '611', delta: 9.4, spark: [70, 82, 79, 95, 92, 101, 92] },
      { label: 'Ticket médio', value: formatBRL(121.6), delta: 2.8, spark: [116, 118, 117, 121, 123, 120, 122] },
    ],
    series: series(['1', '3', '6', '9', '12', '15', '18', '21', '24', '27', '30', 'Hoje'], [4210, 5890, 5120, 6730, 6010, 7120, 7840, 6480, 6920, 7350, 8010, 2620]),
  },
  '90d': {
    kpis: [
      { label: 'Receita', value: formatBRL(201880), delta: 18.9, spark: [48, 52, 61, 58, 66, 72, 79] },
      { label: 'Pedidos', value: '1.734', delta: 14.2, spark: [420, 465, 510, 498, 560, 612, 640] },
      { label: 'Ticket médio', value: formatBRL(116.4), delta: 4.1, spark: [110, 112, 111, 115, 114, 117, 118] },
    ],
    series: series(['Jan', 'Jan', 'Fev', 'Fev', 'Fev', 'Mar', 'Mar', 'Mar', 'Abr', 'Abr', 'Abr', 'Mai'], [12400, 14100, 15800, 15200, 17300, 18900, 20100, 19400, 21700, 23100, 22400, 21500]),
  },
}

export const ORDERS: Order[] = [
  { id: '#2491', customer: 'Larissa Montenegro', product: 'Assinatura Pro', value: 189, status: 'Pago' },
  { id: '#2490', customer: 'Henrique Albuquerque', product: 'Pacote Starter', value: 79, status: 'Pendente' },
  { id: '#2489', customer: 'Camila Ferraz', product: 'Assinatura Pro', value: 189, status: 'Pago' },
  { id: '#2488', customer: 'Otávio Bernardes', product: 'Consultoria', value: 420, status: 'Cancelado' },
  { id: '#2487', customer: 'Priscila Nogueira', product: 'Pacote Starter', value: 79, status: 'Pago' },
]

export const STATUS_CLASS: Record<OrderStatus, string> = {
  Pago: 'bg-success/10 text-success',
  Pendente: 'bg-warning/10 text-warning',
  Cancelado: 'bg-danger/10 text-danger',
}
