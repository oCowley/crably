import { whatsappUrl } from './constants'

/** Categorias inferidas pelo nome do produto (Firestore não guarda categoria). */
export type Category =
  | 'institucional'
  | 'landing'
  | 'vendas'
  | 'ecommerce'
  | 'blog'
  | 'saas'
  | 'portfolio'
  | 'outros'

/** Demos interativos disponíveis (components/demos). */
export type DemoKey = 'institucional' | 'landing' | 'vendas' | 'ecommerce' | 'blog' | 'saas'

export interface CategoryMeta {
  label: string
  features: string[]
  demo?: DemoKey
  featured: boolean
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  landing: {
    label: 'Landing Page',
    features: ['Página única profissional', 'Formulário ou botão de WhatsApp'],
    demo: 'landing',
    featured: true,
  },
  saas: {
    label: 'SaaS',
    features: ['Landing page do produto', 'Seções de recursos e planos'],
    demo: 'saas',
    featured: true,
  },
  institucional: {
    label: 'Institucional',
    features: ['Páginas de sobre, serviços e contato', 'Formulário de contato'],
    demo: 'institucional',
    featured: false,
  },
  vendas: {
    label: 'Página de Vendas',
    features: ['Página focada em conversão', 'Seções de oferta e prova social'],
    demo: 'vendas',
    featured: false,
  },
  ecommerce: {
    label: 'E-commerce',
    features: ['Catálogo de produtos', 'Checkout integrado'],
    demo: 'ecommerce',
    featured: false,
  },
  blog: {
    label: 'Blog / Portal',
    features: ['Estrutura de posts e categorias', 'Otimização básica de SEO'],
    demo: 'blog',
    featured: false,
  },
  portfolio: {
    label: 'Portfólio',
    features: ['Galeria de projetos', 'Página de contato'],
    featured: false,
  },
  outros: {
    label: 'Outros',
    features: ['Site profissional completo', 'Estrutura conforme o modelo'],
    featured: false,
  },
}

const KEYWORDS: { category: Category; keywords: string[] }[] = [
  { category: 'landing', keywords: ['landing'] },
  { category: 'saas', keywords: ['saas', 'app web'] },
  { category: 'portfolio', keywords: ['portf', 'portfolio', 'portfólio'] },
  { category: 'ecommerce', keywords: ['info produto', 'infoproduto', 'info-produto', 'ecommerce', 'e-commerce', 'loja'] },
  { category: 'blog', keywords: ['blog', 'portal', 'conteudo', 'conteúdo'] },
  { category: 'institucional', keywords: ['institucional', 'empresa', 'corporat'] },
  { category: 'vendas', keywords: ['pagina de vendas', 'página de vendas', 'vendas', 'venda', 'vsl', 'sales'] },
]

export function inferCategory(name: string): Category {
  const lower = name.toLowerCase()
  return KEYWORDS.find((k) => k.keywords.some((kw) => lower.includes(kw)))?.category ?? 'outros'
}

/** Abas do filtro do catálogo (null = Todos). */
export const FILTER_CATEGORIES: { value: Category | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'institucional', label: 'Institucional' },
  { value: 'landing', label: 'Landing Page' },
  { value: 'vendas', label: 'Página de Vendas' },
  { value: 'ecommerce', label: 'E-commerce' },
  { value: 'blog', label: 'Blog / Portal' },
  { value: 'saas', label: 'SaaS' },
]

export const INCLUDED_IN_ALL = ['Design responsivo', 'Entrega em até 14 dias úteis', 'Preço fixo', 'Suporte no WhatsApp']

export const WHATSAPP_HELP_URL = whatsappUrl('Olá! Não sei qual modelo de site escolher, podem me ajudar?')
