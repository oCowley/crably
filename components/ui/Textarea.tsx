import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export interface TextareaProps extends ComponentProps<'textarea'> {
  invalid?: boolean
}

export function Textarea({ invalid, className, rows = 4, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      className={cn('field-control h-auto min-h-24 py-3 resize-y leading-relaxed', className)}
      aria-invalid={invalid || rest['aria-invalid'] || undefined}
      {...rest}
    />
  )
}

export default Textarea
