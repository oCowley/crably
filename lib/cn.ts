import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * `cn()` = clsx + tailwind-merge com os tokens do design system v3 registrados,
 * para que `shadow-sticker` dedupe contra `shadow-card`, `rounded-sticker`
 * contra `rounded-xl`, etc. Sempre passar `className` do caller por último.
 */
type CustomGroups = 'sticker-tone' | 'sticker-size' | 'tilt' | 'type' | 'motion' | 'glass' | 'field-size'

const twMerge = extendTailwindMerge<CustomGroups>({
  extend: {
    theme: {
      color: [
        'background', 'surface', 'elevated', 'inset', 'foreground', 'secondary', 'muted', 'faint',
        'border', 'border-subtle', 'border-strong', 'overlay', 'glass-bg', 'glass-border',
        'brand', 'brand-hover', 'brand-light', 'brand-ink', 'on-brand',
        'cobalt', 'cobalt-fill', 'on-cobalt', 'sun', 'sun-text',
        'ink', 'ink-fixed', 'paper-fixed',
        'success', 'warning', 'danger', 'info',
      ],
      shadow: [
        'glow-xs', 'glow-sm', 'glow-md', 'glow-lg', 'card', 'card-hover',
        'sticker', 'sticker-sm', 'sticker-hover', 'glass-1', 'glass-2',
      ],
      radius: ['sticker'],
      tracking: ['display', 'h1', 'h2', 'h3', 'body', 'label', 'mono'],
      ease: ['out', 'expo', 'swift', 'spring-snappy', 'spring-smooth', 'spring-bouncy', 'spring-exit'],
    },
    classGroups: {
      'sticker-tone': [
        'sticker-surface', 'sticker-sun', 'sticker-cobalt', 'sticker-brand',
        'sticker-ink', 'sticker-success', 'sticker-danger',
      ],
      'sticker-size': ['sticker-sm', 'sticker-md', 'sticker-lg', 'sticker-xl'],
      tilt: ['tilt-l', 'tilt-r'],
      type: [
        'type-display', 'type-h1', 'type-h2', 'type-h3', 'type-title', 'type-body',
        'type-body-sm', 'type-small', 'type-label', 'type-kpi', 'type-mono',
      ],
      motion: ['motion-snappy', 'motion-smooth', 'motion-bouncy', 'motion-exit'],
      glass: ['glass', 'glass-1', 'glass-2'],
      'field-size': ['field-sm', 'field-lg'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
