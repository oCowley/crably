'use client'

import * as m from 'motion/react-m'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'

interface Props {
  selected?: boolean
  onClick?: () => void
  /** Id compartilhado do indicador deslizante (layoutId) entre chips do mesmo grupo. */
  layoutGroup?: string
  className?: string
  children: ReactNode
}

/** Chip selecionável com pill deslizante (layoutId) quando `layoutGroup` é informado. */
export function DemoChip({ selected = false, onClick, layoutGroup, className, children }: Props) {
  return (
    <m.button
      type="button"
      role={onClick ? 'tab' : undefined}
      aria-selected={onClick ? selected : undefined}
      onClick={onClick}
      whileTap={{ scale: 0.96 }}
      className={cn(
        'relative inline-flex h-8 items-center rounded-full px-3 text-xs font-medium transition-colors',
        selected ? 'text-paper-fixed' : 'text-secondary hover:text-foreground',
        className
      )}
    >
      {selected && (
        <m.span
          layoutId={layoutGroup}
          className="absolute inset-0 rounded-full bg-(--demo-accent)"
          transition={springs.snappy}
          aria-hidden="true"
        />
      )}
      {!selected && <span className="absolute inset-0 rounded-full border border-border" aria-hidden="true" />}
      <span className="relative">{children}</span>
    </m.button>
  )
}
