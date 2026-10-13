import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'

const SIZE = { sm: 'field-sm', md: '', lg: 'field-lg' }

export interface InputProps extends Omit<ComponentProps<'input'>, 'size'> {
  size?: keyof typeof SIZE
  invalid?: boolean
  iconLeft?: LucideIcon
  /** Slot à direita (botão, unidade, ícone). */
  trailing?: ReactNode
  mono?: boolean
  wrapperClassName?: string
}

export function Input({ size = 'md', invalid, iconLeft: IconLeft, trailing, mono, className, wrapperClassName, ...rest }: InputProps) {
  const control = (
    <input
      className={cn(
        'field-control',
        SIZE[size],
        IconLeft && 'pl-10',
        trailing && 'pr-11',
        mono && 'font-mono text-[13px]',
        className
      )}
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      {...rest}
    />
  )
  if (!IconLeft && !trailing) return control
  return (
    <div className={cn('relative', wrapperClassName)}>
      {IconLeft && (
        <IconLeft
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
      )}
      {control}
      {trailing && <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">{trailing}</div>}
    </div>
  )
}

export default Input
