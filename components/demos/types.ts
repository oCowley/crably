import type { DemoKey } from '@/lib/catalog'

export type { DemoKey }

export type DemoDevice = 'desktop' | 'mobile'

export interface DemoProps {
  /** Largura simulada do frame. Os demos são @container roots; use variantes @md:. */
  device: DemoDevice
}

/** Gerado por scripts/gen-demo-snippets.mjs a partir dos marcadores @snippet:start/end. */
export interface DemoSnippet {
  html: string
  code: string
  lines: number
  file: string
}

export interface DemoMeta {
  key: DemoKey
  /** Nome fictício do cliente simulado. */
  title: string
  description: string
  /** Endereço mostrado na pill do frame (sempre marcado como exemplo). */
  url: string
  /** Cor de acento do site simulado (hex). Não é cor da Crably. */
  accent: string
}
