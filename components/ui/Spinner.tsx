import { cn } from '@/lib/cn'

const SIZE = { sm: 'w-4 h-4 border-2', md: 'w-6 h-6 border-2', lg: 'w-8 h-8 border-[3px]' }

interface Props {
  size?: keyof typeof SIZE
  className?: string
  label?: string
}

export function Spinner({ size = 'md', className, label = 'Carregando' }: Props) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn('inline-block rounded-full border-brand border-t-transparent animate-spin', SIZE[size], className)}
    />
  )
}

export default Spinner
