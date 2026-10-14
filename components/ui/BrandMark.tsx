import Image from 'next/image'
import { cn } from '@/lib/cn'

/* O PNG tem ~25% de margem transparente, então o ícone quase encosta na borda interna. */
const SIZES = {
  sm: { box: 'h-8 w-8 shadow-glow-xs', icon: 26 },
  md: { box: 'h-9 w-9 shadow-glow-xs', icon: 30 },
  lg: { box: 'h-10 w-10 shadow-glow-sm', icon: 34 },
  xl: { box: 'h-12 w-12 shadow-glow-sm', icon: 42 },
} as const

interface Props {
  size?: keyof typeof SIZES
  className?: string
}

/**
 * Marca: caranguejo laranja sobre bloco de tinta fixo (não inverte com o tema).
 * O ícone é laranja com fundo transparente, então nunca vai sobre `bg-brand`.
 */
export function BrandMark({ size = 'lg', className }: Props) {
  const s = SIZES[size]
  return (
    <span className={cn('flex shrink-0 items-center justify-center border-2 border-ink bg-ink-fixed', s.box, className)}>
      <Image src="/images/icone-crably.png" alt="" width={s.icon} height={s.icon} />
    </span>
  )
}

export default BrandMark
