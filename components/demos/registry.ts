import type { ComponentType } from 'react'
import type { DemoKey, DemoMeta, DemoProps, DemoSnippet } from './types'

type DemoModule = { default: ComponentType<DemoProps> }
type SnippetModule = { default: DemoSnippet }

export interface DemoEntry extends DemoMeta {
  load: () => Promise<DemoModule>
  snippet: () => Promise<SnippetModule>
}

/**
 * Registro dos demos interativos, um por tipo de site. Os imports são
 * dinâmicos e estáticos no texto (um chunk por demo). `load` também serve
 * para pré-aquecer o chunk no hover de "Ver demo".
 */
export const DEMOS: Record<DemoKey, DemoEntry> = {
  ecommerce: {
    key: 'ecommerce',
    title: 'Loja Aurora',
    description: 'Catálogo com filtros, carrinho lateral e checkout em dois passos.',
    url: 'exemplo.crably.com.br/loja',
    accent: '#C2410C',
    load: () => import('./ecommerce/Demo'),
    snippet: () => import('./ecommerce/snippet.generated'),
  },
  saas: {
    key: 'saas',
    title: 'Painel Fluxo',
    description: 'Dashboard com sidebar, períodos, KPIs e gráfico animado.',
    url: 'exemplo.crably.com.br/app',
    accent: '#2563EB',
    load: () => import('./saas/Demo'),
    snippet: () => import('./saas/snippet.generated'),
  },
  landing: {
    key: 'landing',
    title: 'Studio Norte',
    description: 'Página única com tema claro/escuro e formulário de contato validado.',
    url: 'exemplo.crably.com.br/studio',
    accent: '#0F766E',
    load: () => import('./landing/Demo'),
    snippet: () => import('./landing/snippet.generated'),
  },
  blog: {
    key: 'blog',
    title: 'Portal Horizonte',
    description: 'Categorias, busca ao vivo e leitura de artigos.',
    url: 'exemplo.crably.com.br/portal',
    accent: '#B45309',
    load: () => import('./blog/Demo'),
    snippet: () => import('./blog/snippet.generated'),
  },
  institucional: {
    key: 'institucional',
    title: 'Construtora Prisma',
    description: 'Navegação por seções com scroll-spy e formulário de contato.',
    url: 'exemplo.crably.com.br/prisma',
    accent: '#1D4ED8',
    load: () => import('./institucional/Demo'),
    snippet: () => import('./institucional/snippet.generated'),
  },
  vendas: {
    key: 'vendas',
    title: 'Curso Método Base',
    description: 'Oferta com contador, planos mensal/anual e perguntas frequentes.',
    url: 'exemplo.crably.com.br/metodo',
    accent: '#16A34A',
    load: () => import('./vendas/Demo'),
    snippet: () => import('./vendas/snippet.generated'),
  },
}

export const DEMO_KEYS = Object.keys(DEMOS) as DemoKey[]

/** Pré-aquece o chunk do demo (chamar no pointerenter/focus de "Ver demo"). */
export function preloadDemo(key: DemoKey) {
  void DEMOS[key].load()
}
