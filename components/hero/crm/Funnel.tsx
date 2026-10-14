'use client'

import { cn } from '@/lib/cn'
import { fmt, type FunnelStage, type StageKey } from './data'

interface Props {
  stages: FunnelStage[]
  selected: StageKey | null
  onSelect: (key: StageKey | null) => void
}

/**
 * Funil horizontal: cor = posição no funil (rampa ordinal de um matiz, o
 * estágio final é o acento). Valores rotulados direto na ponta da barra;
 * clicar filtra a lista de negócios e mostra o detalhe no rodapé.
 */
export function Funnel({ stages, selected, onSelect }: Props) {
  const top = stages[0]?.count || 1
  const last = stages[stages.length - 1]
  const active = stages.find((s) => s.key === selected)

  return (
    <section className="fx-card flex flex-col p-3.5" aria-labelledby="fx-funnel-title">
      <div className="flex items-baseline justify-between gap-2">
        <p id="fx-funnel-title" className="text-xs font-semibold text-(--fx-text)">Funil de vendas</p>
        <p className="text-[10px] text-(--fx-muted)">clique para filtrar</p>
      </div>

      <ol className="mt-2.5 space-y-0.5">
        {stages.map((s, i) => {
          const isSel = selected === s.key
          return (
            <li key={s.key}>
              <button
                type="button"
                aria-pressed={isSel}
                onClick={() => onSelect(isSel ? null : s.key)}
                className={cn(
                  'group grid w-full grid-cols-[5.25rem_1fr_3.25rem_2.25rem] items-center gap-2 rounded-md px-1.5 py-2 text-left outline-none transition-[opacity,background-color] duration-200 hover:bg-(--fx-hover) focus-visible:ring-2 focus-visible:ring-(--fx-accent-line)',
                  selected && !isSel && 'opacity-40 hover:opacity-80',
                  isSel && 'bg-(--fx-hover)'
                )}
              >
                <span className="flex min-w-0 items-center gap-1.5 text-[11px] text-(--fx-text-2)">
                  <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: `var(--fx-stage-${i + 1})` }} aria-hidden="true" />
                  <span className="truncate">{s.label}</span>
                </span>
                <span className="relative h-3" aria-hidden="true">
                  <span
                    className="absolute inset-y-0 left-0 rounded-r-[4px] transition-[width,filter] duration-700 ease-out group-hover:brightness-125"
                    style={{ width: `${Math.max(3, (s.count / top) * 100)}%`, background: `var(--fx-stage-${i + 1})` }}
                  />
                </span>
                <span className="text-right text-[11px] font-semibold tabular-nums text-(--fx-text)">{fmt.int(s.count)}</span>
                <span className="text-right text-[10px] tabular-nums text-(--fx-muted)">{s.conv === null ? '' : fmt.pct(s.conv, 0)}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <p className="mt-auto border-t border-(--fx-line) pt-2.5 text-[11px] leading-relaxed text-(--fx-text-2)" aria-live="polite">
        {active ? (
          <>
            <span className="font-semibold text-(--fx-text)">{active.label}:</span> {fmt.int(active.count)} negócios, {fmt.brlCompact(active.value)}
            {active.key === 'fechado' ? ' faturados' : ' estimados'}
            {active.conv !== null && `, ${fmt.pct(active.conv, 0)} do estágio anterior`}.
          </>
        ) : (
          <>
            <span className="font-semibold text-(--fx-text)">{fmt.pct((last.count / top) * 100)}</span> dos leads viraram clientes no período.
          </>
        )}
      </p>
    </section>
  )
}
