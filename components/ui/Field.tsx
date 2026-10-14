import { Children, cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Props {
  label: ReactNode
  /** id do controle; gerado quando omitido (o Field injeta no filho único). */
  htmlFor?: string
  hint?: ReactNode
  error?: ReactNode
  required?: boolean
  className?: string
  children: ReactNode
}

type ControlProps = {
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'true' | 'false'
  required?: boolean
}

/**
 * Label acima, hint opcional, erro abaixo. Injeta id/aria-describedby/aria-invalid
 * no filho único (Input/Select/Textarea). Nunca placeholder como label.
 */
export function Field({ label, htmlFor, hint, error, required, className, children }: Props) {
  const generated = useId()
  const id = htmlFor ?? `field-${generated}`
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const only = Children.count(children) === 1 ? Children.only(children) : null
  const control =
    only && isValidElement<ControlProps>(only)
      ? cloneElement(only as ReactElement<ControlProps>, {
          id: only.props.id ?? id,
          'aria-describedby': [only.props['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined,
          'aria-invalid': error ? true : only.props['aria-invalid'],
          required: only.props.required ?? required,
        })
      : children

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="flex items-center gap-0.5 text-sm font-medium text-foreground">
        {label}
        {required && (
          <span className="text-danger ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {control}
      {hint && !error && (
        <p id={hintId} className="type-small text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="type-small text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default Field
