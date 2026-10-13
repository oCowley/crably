import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { SkeletonTable, Skeleton } from './Skeleton'

export function Table({ className, children, ...rest }: ComponentProps<'table'>) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className={cn('w-full text-left text-sm border-collapse', className)} {...rest}>
        {children}
      </table>
    </div>
  )
}

export function THead({ className, children, ...rest }: ComponentProps<'thead'>) {
  return (
    <thead className={cn('sticky top-0 z-(--z-raised) bg-elevated/95 backdrop-blur-sm', className)} {...rest}>
      {children}
    </thead>
  )
}

export function TBody({ className, children, ...rest }: ComponentProps<'tbody'>) {
  return (
    <tbody className={cn('divide-y divide-border', className)} {...rest}>
      {children}
    </tbody>
  )
}

export function TR({ className, children, ...rest }: ComponentProps<'tr'>) {
  return (
    <tr className={cn('transition-colors hover:bg-elevated/60', className)} {...rest}>
      {children}
    </tr>
  )
}

export function TH({ className, children, ...rest }: ComponentProps<'th'>) {
  return (
    <th scope="col" className={cn('type-label text-muted px-4 py-3 font-medium whitespace-nowrap', className)} {...rest}>
      {children}
    </th>
  )
}

export function TD({ className, children, ...rest }: ComponentProps<'td'>) {
  return (
    <td className={cn('px-4 py-3 align-middle tabular-nums', className)} {...rest}>
      {children}
    </td>
  )
}

interface ResponsiveListProps<T> {
  rows: T[]
  keyOf: (row: T) => string
  /** Cabeçalho da tabela (<TR><TH/>…</TR>). */
  head: ReactNode
  renderRow: (row: T) => ReactNode
  renderCard: (row: T) => ReactNode
  loading?: boolean
  emptyState?: ReactNode
  cols?: number
  className?: string
}

/** Tabela em md+, cards empilhados abaixo. Skeleton e vazio embutidos. */
export function ResponsiveList<T>({ rows, keyOf, head, renderRow, renderCard, loading, emptyState, cols = 5, className }: ResponsiveListProps<T>) {
  if (loading) {
    return (
      <div className={className}>
        <div className="hidden md:block rounded-2xl border border-border bg-surface p-4">
          <SkeletonTable rows={5} cols={cols} />
        </div>
        <div className="md:hidden space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} variant="card" className="h-28" />
          ))}
        </div>
      </div>
    )
  }
  if (rows.length === 0) return <div className={className}>{emptyState}</div>
  return (
    <div className={className}>
      <div className="hidden md:block">
        <Table>
          <THead>{head}</THead>
          <TBody>{rows.map((row) => renderRow(row))}</TBody>
        </Table>
      </div>
      <ul className="md:hidden space-y-3">
        {rows.map((row) => (
          <li key={keyOf(row)}>{renderCard(row)}</li>
        ))}
      </ul>
    </div>
  )
}

export default Table
