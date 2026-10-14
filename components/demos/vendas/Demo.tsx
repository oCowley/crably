'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { ArrowRight, CheckCircle2, ChevronDown, Clock3, LoaderCircle, Play, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import { DemoButton, DemoChip, DemoToast } from '../primitives'
import type { DemoProps } from '../types'
import { BENEFITS, FAQ, INCLUDED, OFFER_SECONDS, PLANS, PRODUCT, formatBRL, type PlanKey } from './data'

const PLAN_KEYS = Object.keys(PLANS) as PlanKey[]

function formatClock(total: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`
}

// @snippet:start
/** Contador de exemplo: parte de um tempo fixo e só começa a correr no cliente. */
function useCountdown(initialSeconds: number) {
  const [remaining, setRemaining] = useState(initialSeconds)

  useEffect(() => {
    const id = setInterval(() => setRemaining((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(id)
  }, [])

  return remaining
}

/** Mensal / Anual: a pill desliza entre os chips e o preço vira com AnimatePresence. */
function PlanToggle({ plan, onChange }: { plan: PlanKey; onChange: (plan: PlanKey) => void }) {
  const current = PLANS[plan]

  return (
    <>
      <div className="flex items-center gap-1" role="tablist" aria-label="Plano">
        {PLAN_KEYS.map((key) => (
          <DemoChip key={key} selected={plan === key} onClick={() => onChange(key)} layoutGroup="metodo-plan">
            {PLANS[key].label}
          </DemoChip>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <m.div
          key={plan}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={springs.snappy}
          className="mt-4 min-h-16"
        >
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold tracking-tight tabular-nums">{formatBRL(current.price)}</span>
            <span className="text-sm text-muted">{current.period}</span>
          </div>
          {current.savings && (
            <span className="mt-2 inline-flex rounded-full bg-(--demo-accent)/10 px-2.5 py-0.5 text-xs font-medium text-(--demo-accent)">
              {current.savings}
            </span>
          )}
        </m.div>
      </AnimatePresence>
    </>
  )
}
// @snippet:end

export default function Demo({ device }: DemoProps) {
  const remaining = useCountdown(OFFER_SECONDS)
  const [plan, setPlan] = useState<PlanKey>('anual')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle')
  const [toast, setToast] = useState<string | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const pricingRef = useRef<HTMLElement>(null)
  const faqId = useId()

  useEffect(() => {
    if (status !== 'loading') return
    const t = setTimeout(() => {
      setStatus('done')
      setToast(`Vaga garantida no plano ${PLANS[plan].label.toLowerCase()}`)
    }, 700)
    return () => clearTimeout(t)
  }, [status, plan])

  const scrollToPricing = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    pricingRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }
  const dismissToast = useCallback(() => setToast(null), [])

  return (
    <div className="relative min-h-full bg-background text-foreground" data-device={device}>
      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 bg-(--demo-accent) px-4 py-2 text-center text-xs font-medium text-paper-fixed">
        <Clock3 size={14} aria-hidden="true" />
        <span>
          Oferta de lançamento termina em <span className="font-mono tabular-nums">{formatClock(remaining)}</span>
        </span>
        <span className="text-[10px] font-normal text-paper-fixed/70">contador de exemplo</span>
      </div>

      <header className="sticky top-0 z-(--z-sticky) flex items-center justify-between border-b border-border bg-surface/90 px-5 py-3 backdrop-blur">
        <span className="text-sm font-bold tracking-tight">{PRODUCT.name}</span>
        <DemoButton size="sm" onClick={scrollToPricing}>
          Garantir vaga
        </DemoButton>
      </header>

      <section className="mx-auto grid max-w-4xl gap-8 px-5 py-10 @md:grid-cols-[1.15fr_1fr] @md:items-center @md:px-8">
        <div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-balance @md:text-[2rem]">{PRODUCT.headline}</h1>
          <p className="mt-4 text-base text-secondary text-pretty">{PRODUCT.subtext}</p>
          <div className="mt-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-(--demo-accent)/10 text-sm font-bold text-(--demo-accent)" aria-hidden="true">
              {PRODUCT.instructor.initials}
            </span>
            <div className="text-sm leading-tight">
              <p className="font-semibold">{PRODUCT.instructor.name}</p>
              <p className="text-muted">{PRODUCT.instructor.role}</p>
            </div>
          </div>
          <DemoButton className="mt-6" onClick={scrollToPricing}>
            Quero começar
            <ArrowRight size={16} aria-hidden="true" />
          </DemoButton>
        </div>

        <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl bg-linear-to-br from-(--demo-accent) via-(--demo-accent)/80 to-foreground/70 @md:block" aria-hidden="true">
          <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-paper-fixed/20 text-paper-fixed backdrop-blur-sm">
            <Play size={22} fill="currentColor" />
          </span>
          <div className="absolute inset-x-4 bottom-4 rounded-xl bg-surface p-3 shadow-card">
            <p className="text-[10px] font-medium uppercase tracking-wider text-muted">Aula 3 de 8</p>
            <p className="mt-0.5 text-sm font-semibold">Separando o pessoal do negócio</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-inset">
              <div className="h-full w-2/5 rounded-full bg-(--demo-accent)" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface">
        <ul className="mx-auto grid max-w-4xl gap-5 px-5 py-8 @md:grid-cols-2 @md:px-8">
          {BENEFITS.map((b) => (
            <li key={b.title} className="flex gap-3">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-(--demo-accent)" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">{b.title}</p>
                <p className="mt-0.5 text-sm text-secondary">{b.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section ref={pricingRef} className="mx-auto max-w-4xl scroll-mt-14 px-5 py-10 @md:px-8">
        <h2 className="text-xl font-bold tracking-tight">Escolha seu plano</h2>
        <p className="mt-1 text-sm text-secondary">Acesso imediato depois da confirmação do pagamento.</p>

        <div className="mt-6 grid gap-6 rounded-2xl border border-border bg-surface p-5 shadow-card @md:grid-cols-2 @md:p-7">
          <div className="flex flex-col">
            {status === 'done' ? (
              <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={springs.smooth} className="flex flex-1 flex-col justify-center py-2" role="status">
                <CheckCircle2 size={32} className="text-success" aria-hidden="true" />
                <p className="mt-3 text-base font-semibold">Inscrição confirmada.</p>
                <p className="mt-1 text-sm text-secondary">Enviamos o acesso para o seu e-mail.</p>
                <button type="button" onClick={() => setStatus('idle')} className="mt-4 self-start text-sm font-medium text-(--demo-accent) underline-offset-4 hover:underline">
                  Voltar
                </button>
              </m.div>
            ) : (
              <>
                <PlanToggle plan={plan} onChange={setPlan} />
                <DemoButton className="mt-5 w-full" onClick={() => setStatus('loading')} disabled={status === 'loading'} aria-busy={status === 'loading'}>
                  {status === 'loading' ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : null}
                  {status === 'loading' ? 'Processando' : 'Garantir minha vaga'}
                </DemoButton>
                <p className="mt-3 text-xs text-muted">Pagamento seguro. Parcele em até 12x no cartão.</p>
              </>
            )}
          </div>

          <ul className="space-y-2.5 border-t border-border pt-5 @md:border-l @md:border-t-0 @md:pl-7 @md:pt-0">
            <li className="text-xs font-medium uppercase tracking-wider text-muted">O que está incluído</li>
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-(--demo-accent)" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-10 @md:px-8">
        <h2 className="text-xl font-bold tracking-tight">Perguntas frequentes</h2>
        <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-surface">
          {FAQ.map((item, i) => {
            const open = openFaq === i
            const panelId = `${faqId}-${i}`
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-medium"
                >
                  {item.q}
                  <ChevronDown size={16} className={cn('shrink-0 text-muted transition-transform duration-300', open && 'rotate-180')} aria-hidden="true" />
                </button>
                <div id={panelId} className={cn('grid transition-[grid-template-rows] duration-300', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                  <div className="min-h-0 overflow-hidden">
                    <p className="px-4 pb-4 text-sm text-secondary">{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <footer className="flex items-center justify-center gap-2 border-t border-border px-5 py-5 text-xs text-muted">
        <ShieldCheck size={14} aria-hidden="true" />
        {PRODUCT.guarantee}
      </footer>

      <div className="sticky bottom-0 z-(--z-raised) h-0">
        <DemoToast message={toast} onDone={dismissToast} />
      </div>
    </div>
  )
}
