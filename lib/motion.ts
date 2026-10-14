import type { Transition, Variants } from 'motion/react'

/**
 * Springs compartilhados (motion/react). Espelham os easings CSS `motion-*`.
 * Regra: criticamente amortecido por padrão (bounce 0). `bouncy` só depois de
 * momentum real (release de drag/flick), nunca em algo que apenas apareceu.
 */
export const springs = {
  snappy: { type: 'spring', duration: 0.3, bounce: 0 },
  smooth: { type: 'spring', duration: 0.45, bounce: 0 },
  bouncy: { type: 'spring', duration: 0.5, bounce: 0.25 },
  exit: { type: 'spring', duration: 0.2, bounce: 0 },
} as const satisfies Record<string, Transition>

/** Painel "carimba": entra um pouco maior e assenta, sai pelo mesmo caminho. Sem blur. */
export const materialize: Variants = {
  initial: { opacity: 0, scale: 1.04, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0, transition: springs.snappy },
  exit: { opacity: 0, scale: 0.98, y: 8, transition: springs.exit },
}

/** Fallback para prefers-reduced-motion: só cross-fade, sem transform. */
export const fadeOnly: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
}

/**
 * Projeta onde um gesto vai parar (offset + velocidade * k). Usado por Sheet e
 * Toast para decidir dismiss a partir do momentum, não só da posição.
 */
export function projectDismiss(offset: number, velocity: number, k = 0.2) {
  return offset + velocity * k
}
