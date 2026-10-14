'use client'

import { Link2, Pencil, Trash2, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sticker } from '@/components/ui/Sticker'
import { formatBRL } from '@/lib/money'
import type { CartItem } from '@/types'

interface Props {
  item: CartItem
  onEdit: () => void
  onRemove: () => void
}

export function CartItemCard({ item, onEdit, onRemove }: Props) {
  return (
    <Card as="article" padding="none" className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold text-foreground">{item.productName}</h3>
            {item.prazo === '7dias' ? (
              <Sticker tone="brand" size="sm" icon={Zap}>
                7 dias express
              </Sticker>
            ) : (
              <Badge tone="neutral" size="sm">
                14 dias
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm font-medium text-secondary">{item.projectName}</p>
          <p className="type-body-sm mt-1 line-clamp-2 text-muted">{item.briefing}</p>
          {item.reference && (
            <p className="type-small mt-1.5 flex items-center gap-1.5 truncate text-muted">
              <Link2 size={11} aria-hidden="true" />
              {item.reference}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-3">
          <span className="font-display text-lg font-bold tabular-nums text-foreground">{formatBRL(item.finalPrice)}</span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Editar ${item.projectName || item.productName}`}>
              <Pencil size={15} />
            </Button>
            <Button variant="ghost" size="icon" onClick={onRemove} aria-label={`Remover ${item.projectName || item.productName}`} className="hover:text-danger">
              <Trash2 size={15} />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default CartItemCard
