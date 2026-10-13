import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

const SIZE = { sm: 'field-sm', md: '', lg: 'field-lg' }

export interface SelectProps extends Omit<ComponentProps<'select'>, 'size'> {
  size?: keyof typeof SIZE
  invalid?: boolean
  wrapperClassName?: string
}

export function Select({ size = 'md', invalid, className, wrapperClassName, children, ...rest }: SelectProps) {
  return (
    <div className={cn('relative', wrapperClassName)}>
      <select
        className={cn('field-control appearance-none pr-10 cursor-pointer', SIZE[size], className)}
        aria-invalid={invalid || rest['aria-invalid'] || undefined}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </div>
  )
}

export default Select
