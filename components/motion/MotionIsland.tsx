'use client'

import { LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'

const loadFeatures = () => import('@/lib/motion-features').then((mod) => mod.default)

/**
 * Raiz de toda ilha que usa motion. Carrega as features (domMax) em chunk
 * separado e cacheado, exige `m.*` (strict) e respeita prefers-reduced-motion.
 * Nunca colocar no root layout: a landing não deve pagar o chunk do motion.
 */
export function MotionIsland({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}

export default MotionIsland
