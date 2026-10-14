'use client'

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface TabItem<V extends string = string> {
  value: V
  label: string
  icon?: LucideIcon
  count?: number
  /** Texto auxiliar sob o label (ex.: "Confirmação imediata"). */
  sublabel?: string
}

interface Props<V extends string> {
  value: V
  onChange: (value: V) => void
  items: TabItem<V>[]
  /** underline: sublinhado de 3px. pill: controle segmentado com borda de 2px e bloco laranja. */
  variant?: 'underline' | 'pill'
  size?: 'sm' | 'md'
  /** Estica os itens para ocupar a largura (segmented control). */
  fill?: boolean
  'aria-label'?: string
  className?: string
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/**
 * Abas sem motion: o indicador é medido (useLayoutEffect + ResizeObserver) e
 * desliza com transição CSS spring. role=tablist com setas e Home/End.
 * Se não couber, a lista rola na horizontal dentro do próprio espaço (sem
 * empurrar a página) e mantém a aba selecionada à vista.
 */
export function Tabs<V extends string>({
  value,
  onChange,
  items,
  variant = 'underline',
  size = 'md',
  fill = false,
  className,
  ...rest
}: Props<V>) {
  const listRef = useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = useState<{ x: number; w: number; ready: boolean }>({ x: 0, w: 0, ready: false })
  const baseId = useId()

  const measure = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const el = list.querySelector<HTMLElement>(`[data-value="${CSS.escape(value)}"]`)
    if (!el) return
    setIndicator({ x: el.offsetLeft, w: el.offsetWidth, ready: true })
    if (el.offsetLeft < list.scrollLeft || el.offsetLeft + el.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollTo({ left: Math.max(0, el.offsetLeft - 8) })
    }
  }, [value])

  useIsoLayoutEffect(() => {
    measure()
  }, [measure, items])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const ro = new ResizeObserver(() => measure())
    ro.observe(list)
    return () => ro.disconnect()
  }, [measure])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = items.findIndex((i) => i.value === value)
    if (idx < 0) return
    let next = idx
    if (e.key === 'ArrowRight') next = (idx + 1) % items.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + items.length) % items.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = items.length - 1
    else return
    e.preventDefault()
    onChange(items[next].value)
    listRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(items[next].value)}"]`)?.focus()
  }

  const pill = variant === 'pill'

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={rest['aria-label']}
      onKeyDown={onKeyDown}
      className={cn(
        'relative flex max-w-full min-w-0 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        // trilho do underline como sombra interna: com overflow, uma borda + indicador em -2px seria cortada
        pill ? 'gap-1 border-2 border-ink bg-surface p-1' : 'gap-1 shadow-[inset_0_-2px_0_0_var(--ink)]',
        fill && '[&>[role=tab]]:flex-1',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute transition-[transform,width,opacity] motion-snappy will-change-transform',
          pill ? 'bottom-1 top-1 bg-brand' : 'bottom-0 h-[3px] bg-brand',
          indicator.ready ? 'opacity-100' : 'opacity-0'
        )}
        style={{ transform: `translateX(${indicator.x}px)`, width: indicator.w, left: 0 }}
      />
      {items.map((item) => {
        const selected = item.value === value
        const Icon = item.icon
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${baseId}-${item.value}`}
            data-value={item.value}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            className={cn(
              'press relative z-(--z-raised) inline-flex items-center justify-center gap-2 whitespace-nowrap font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
              size === 'sm' ? 'px-3 text-xs' : 'px-4 text-sm',
              pill ? (size === 'sm' ? 'h-8' : 'h-10') : cn('pb-3', size === 'sm' ? 'pt-1' : 'pt-2'),
              pill ? (selected ? 'text-on-brand' : 'text-secondary hover:text-foreground') : selected ? 'text-foreground' : 'text-muted hover:text-foreground',
              item.sublabel && 'h-auto flex-col gap-0 py-2 leading-tight'
            )}
          >
            <span className="inline-flex items-center gap-2">
              {Icon && <Icon size={size === 'sm' ? 14 : 16} strokeWidth={2.5} aria-hidden="true" />}
              {item.label}
              {typeof item.count === 'number' && (
                <span
                  className={cn(
                    'inline-flex h-5 min-w-5 items-center justify-center border px-1 font-mono text-[10px] tabular-nums',
                    pill && selected ? 'border-ink-fixed/40 text-on-brand' : 'border-ink text-foreground'
                  )}
                >
                  {item.count}
                </span>
              )}
            </span>
            {item.sublabel && <span className={cn('type-small font-medium', pill && selected ? 'text-on-brand/80' : 'text-muted')}>{item.sublabel}</span>}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
