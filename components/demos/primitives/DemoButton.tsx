'use client'

import * as m from 'motion/react-m'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props extends Omit<ComponentProps<typeof m.button>, 'children'> {
  variant?: 'solid' | 'outline' | 'ghost'
  size?: 'sm' | 'md'
  children: ReactNode
}

/**
 * Botão do site simulado: usa `--demo-accent` (cor do cliente), não a marca
 * Crably. Feedback no pointer-down via whileTap.
 */
export function DemoButton({ variant = 'solid', size = 'md', className, children, ...rest }: Props) {
  return (
    <m.button
      type="button"
      whileTap={{ scale: 0.96 }}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--demo-accent)/50',
        size === 'sm' ? 'h-8 px-3 text-xs' : 'h-10 px-4 text-sm',
        variant === 'solid' && 'bg-(--demo-accent) text-paper-fixed hover:brightness-110',
        variant === 'outline' && 'border border-border text-foreground hover:border-(--demo-accent) hover:text-(--demo-accent)',
        variant === 'ghost' && 'text-secondary hover:bg-foreground/5 hover:text-foreground',
        className
      )}
      {...rest}
    >
      {children}
    </m.button>
  )
}
