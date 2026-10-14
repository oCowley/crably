'use client'

import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { useCart } from '@/contexts/CartContext'

/** Carrinho no header do cliente: contagem em sticker brand que "pula" ao mudar. */
export function CartButton() {
  const { items } = useCart()
  const count = items.length
  return (
    <Link
      href="/dashboard/carrinho"
      className="press relative flex h-9 w-9 items-center justify-center rounded-xl text-secondary transition-colors hover:bg-foreground/5 hover:text-foreground"
      aria-label={`Carrinho (${count} ${count === 1 ? 'item' : 'itens'})`}
    >
      <ShoppingCart size={19} aria-hidden="true" />
      {count > 0 && (
        <span
          key={count}
          className="animate-pop-in absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-sticker border-2 border-ink bg-brand px-1 font-mono text-[10px] font-bold text-on-brand"
        >
          {count > 9 ? '9+' : count}
        </span>
      )}
    </Link>
  )
}

export default CartButton
