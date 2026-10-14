'use client'

import { useId, type ComponentProps, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props extends Omit<ComponentProps<'input'>, 'size'> {
  label: ReactNode
  error?: string
}

/** Campo do site simulado: label acima, erro abaixo, foco na cor do cliente. */
export function DemoInput({ label, error, className, id, ...rest }: Props) {
  const generated = useId()
  const inputId = id ?? generated
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-err` : undefined}
        className={cn(
          'h-10 w-full rounded-lg border border-border bg-inset px-3 text-sm text-foreground placeholder:text-muted',
          'focus:outline-none focus:border-(--demo-accent) focus:ring-2 focus:ring-(--demo-accent)/20',
          error && 'border-danger focus:border-danger focus:ring-danger/20',
          className
        )}
        {...rest}
      />
      {error && (
        <p id={`${inputId}-err`} className="text-xs text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
