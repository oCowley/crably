'use client'

import { useCallback, useMemo, useReducer, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { CheckCircle2, CreditCard, Minus, Plus, QrCode, ShoppingBag, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import { DemoButton, DemoChip, DemoToast } from '../primitives'
import type { DemoProps } from '../types'
import { FILTERS, PRODUCTS, formatBRL, type Filter, type Product } from './data'

type Line = { product: Product; qty: number }
type CartAction = { type: 'add'; product: Product } | { type: 'inc' | 'dec' | 'remove'; id: string } | { type: 'clear' }
type Step = 'cart' | 'checkout' | 'done'

// @snippet:start
/** Carrinho como reducer puro: cada ação devolve um novo estado, fácil de testar. */
function cartReducer(lines: Line[], action: CartAction): Line[] {
  switch (action.type) {
    case 'add': {
      const found = lines.find((l) => l.product.id === action.product.id)
      if (found) return lines.map((l) => (l === found ? { ...l, qty: l.qty + 1 } : l))
      return [...lines, { product: action.product, qty: 1 }]
    }
    case 'inc':
      return lines.map((l) => (l.product.id === action.id ? { ...l, qty: l.qty + 1 } : l))
    case 'dec':
      return lines.flatMap((l) => (l.product.id === action.id ? (l.qty > 1 ? [{ ...l, qty: l.qty - 1 }] : []) : [l]))
    case 'remove':
      return lines.filter((l) => l.product.id !== action.id)
    case 'clear':
      return []
  }
}

/** Grade de produtos: o filtro reordena com `layout` e entra/sai com AnimatePresence. */
function ProductGrid({ products, onAdd }: { products: Product[]; onAdd: (p: Product) => void }) {
  return (
    <m.div layout className="grid grid-cols-2 gap-4 @md:grid-cols-3">
      <AnimatePresence initial={false}>
        {products.map((product) => (
          <m.article
            key={product.id}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1, transition: springs.smooth }}
            exit={{ opacity: 0, scale: 0.96, transition: springs.exit }}
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
          >
            <div className="aspect-[4/3]" style={{ background: product.art }} aria-hidden="true" />
            <div className="flex flex-1 flex-col gap-1 p-3">
              <p className="text-sm font-semibold leading-tight">{product.name}</p>
              <p className="text-xs text-muted">{product.category}</p>
              <div className="mt-auto flex items-center justify-between pt-3">
                <span className="text-sm font-bold tabular-nums">{formatBRL(product.price)}</span>
                <DemoButton size="sm" onClick={() => onAdd(product)} aria-label={`Adicionar ${product.name}`}>
                  <Plus size={14} aria-hidden="true" />
                  Adicionar
                </DemoButton>
              </div>
            </div>
          </m.article>
        ))}
      </AnimatePresence>
    </m.div>
  )
}
// @snippet:end

export default function Demo({ device }: DemoProps) {
  const [lines, dispatch] = useReducer(cartReducer, [])
  const [filter, setFilter] = useState<Filter>('Todos')
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('cart')
  const [pay, setPay] = useState<'pix' | 'card'>('pix')
  const [toast, setToast] = useState<string | null>(null)

  const products = useMemo(() => (filter === 'Todos' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter)), [filter])
  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0)

  const add = useCallback((product: Product) => {
    dispatch({ type: 'add', product })
    setToast(`${product.name} adicionado ao carrinho`)
  }, [])

  const finish = () => {
    setStep('done')
    setToast('Pedido confirmado')
  }
  const backToStore = () => {
    dispatch({ type: 'clear' })
    setStep('cart')
    setOpen(false)
  }

  return (
    <div className="relative min-h-full bg-surface text-foreground" data-device={device}>
      <header className="sticky top-0 z-(--z-raised) flex h-14 items-center justify-between border-b border-border bg-surface/90 px-4 backdrop-blur @md:px-6">
        <span className="font-display text-lg font-bold tracking-tight">Loja Aurora</span>
        <nav className="hidden items-center gap-5 text-sm text-secondary @md:flex" aria-label="Seções da loja">
          <span>Novidades</span>
          <span>Coleções</span>
          <span>Sobre</span>
        </nav>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative inline-flex h-9 items-center gap-2 rounded-full border border-border px-3 text-sm font-medium transition-colors hover:border-(--demo-accent)"
          aria-label={`Abrir carrinho, ${count} itens`}
        >
          <ShoppingBag size={16} aria-hidden="true" />
          Carrinho
          <AnimatePresence mode="popLayout" initial={false}>
            {count > 0 && (
              <m.span
                key={count}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1, transition: springs.bouncy }}
                exit={{ scale: 0.6, opacity: 0 }}
                className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--demo-accent) px-1 text-[11px] font-bold tabular-nums text-paper-fixed"
              >
                {count}
              </m.span>
            )}
          </AnimatePresence>
        </button>
      </header>

      <section className="px-4 pb-8 pt-6 @md:px-6">
        <h1 className="text-2xl font-bold tracking-tight @md:text-3xl">Peças para uma casa com luz própria.</h1>
        <p className="mt-1.5 max-w-md text-sm text-secondary">Luminárias, vasos e têxteis feitos por artesãos do interior de Minas.</p>
        <div className="mt-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Categorias">
          {FILTERS.map((f) => (
            <DemoChip key={f} selected={filter === f} onClick={() => setFilter(f)} layoutGroup="aurora-cat">
              {f}
            </DemoChip>
          ))}
        </div>
        <div className="mt-5">
          <ProductGrid products={products} onAdd={add} />
        </div>
      </section>

      <AnimatePresence>
        {open && (
          <>
            <m.button
              type="button"
              aria-label="Fechar carrinho"
              className="absolute inset-0 z-(--z-sticky) bg-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <m.aside
              role="dialog"
              aria-label="Carrinho"
              initial={{ x: '100%' }}
              animate={{ x: 0, transition: springs.smooth }}
              exit={{ x: '100%', transition: springs.exit }}
              className="absolute inset-y-0 right-0 z-(--z-nav) flex w-full max-w-sm flex-col border-l border-border bg-surface shadow-card-hover"
            >
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="font-semibold">{step === 'done' ? 'Pedido' : step === 'checkout' ? 'Pagamento' : `Carrinho (${count})`}</p>
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-muted hover:bg-foreground/5 hover:text-foreground" aria-label="Fechar">
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-auto p-4">
                {step === 'done' ? (
                  <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                    <CheckCircle2 size={40} className="text-(--demo-accent)" aria-hidden="true" />
                    <p className="text-lg font-semibold">Pedido confirmado</p>
                    <p className="text-sm text-muted">
                      Número <span className="font-mono text-foreground">#A-1042</span>. Enviamos o resumo por e-mail.
                    </p>
                    <DemoButton variant="outline" onClick={backToStore} className="mt-2">
                      Voltar à loja
                    </DemoButton>
                  </div>
                ) : lines.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-muted">
                    <ShoppingBag size={28} aria-hidden="true" />
                    Seu carrinho está vazio.
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {lines.map((l) => (
                      <li key={l.product.id} className="flex items-center gap-3">
                        <span className="h-12 w-12 shrink-0 rounded-lg" style={{ background: l.product.art }} aria-hidden="true" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{l.product.name}</p>
                          <p className="text-xs text-muted tabular-nums">{formatBRL(l.product.price)}</p>
                        </div>
                        {step === 'cart' ? (
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => dispatch({ type: 'dec', id: l.product.id })} className="rounded-md border border-border p-1 hover:bg-elevated" aria-label="Diminuir">
                              <Minus size={12} aria-hidden="true" />
                            </button>
                            <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                            <button type="button" onClick={() => dispatch({ type: 'inc', id: l.product.id })} className="rounded-md border border-border p-1 hover:bg-elevated" aria-label="Aumentar">
                              <Plus size={12} aria-hidden="true" />
                            </button>
                            <button type="button" onClick={() => dispatch({ type: 'remove', id: l.product.id })} className="ml-1 rounded-md p-1 text-muted hover:text-danger" aria-label="Remover">
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs tabular-nums text-muted">x{l.qty}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}

                {step === 'checkout' && (
                  <div className="mt-5 space-y-2">
                    <p className="text-xs font-medium text-muted">Forma de pagamento</p>
                    <div className="flex gap-1.5" role="tablist" aria-label="Pagamento">
                      <DemoChip selected={pay === 'pix'} onClick={() => setPay('pix')} layoutGroup="aurora-pay">
                        <QrCode size={13} className="mr-1 inline" aria-hidden="true" />PIX
                      </DemoChip>
                      <DemoChip selected={pay === 'card'} onClick={() => setPay('card')} layoutGroup="aurora-pay">
                        <CreditCard size={13} className="mr-1 inline" aria-hidden="true" />Cartão
                      </DemoChip>
                    </div>
                    <p className="text-xs text-muted">{pay === 'pix' ? 'Aprovação na hora, sem taxas.' : 'Em até 3x sem juros.'}</p>
                  </div>
                )}
              </div>

              {step !== 'done' && lines.length > 0 && (
                <div className="border-t border-border p-4">
                  <div className="mb-3 flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <span className={cn('font-bold tabular-nums')}>{formatBRL(subtotal)}</span>
                  </div>
                  {step === 'cart' ? (
                    <DemoButton className="w-full" onClick={() => setStep('checkout')}>Finalizar compra</DemoButton>
                  ) : (
                    <DemoButton className="w-full" onClick={finish}>Confirmar pedido</DemoButton>
                  )}
                </div>
              )}
            </m.aside>
          </>
        )}
      </AnimatePresence>

      <DemoToast message={toast} onDone={() => setToast(null)} />
    </div>
  )
}
