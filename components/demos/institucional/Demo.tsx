'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import * as m from 'motion/react-m'
import { CheckCircle2, LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { springs } from '@/lib/motion'
import { DemoButton, DemoInput, DemoToast } from '../primitives'
import type { DemoProps } from '../types'
import { SECTIONS, SERVICES, STATS, VALUES, WORKS, art, type SectionId } from './data'

type Errors = Partial<Record<'name' | 'email' | 'message', string>>

// @snippet:start
/**
 * Scroll-spy no container do próprio site: um IntersectionObserver com
 * `root` apontando para a área que rola, não para a janela.
 */
function useScrollSpy(rootRef: React.RefObject<HTMLElement | null>, ids: SectionId[]) {
  const [active, setActive] = useState<SectionId>(ids[0])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible) setActive(visible.target.id as SectionId)
      },
      { root, rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    )
    ids.forEach((id) => {
      const el = root.querySelector<HTMLElement>(`#${id}`)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [rootRef, ids])

  return active
}

/** Navegação com indicador deslizante (layoutId) e rolagem suave até a seção. */
function SectionNav({ active, onGo }: { active: SectionId; onGo: (id: SectionId) => void }) {
  return (
    <nav className="flex gap-1 overflow-x-auto" aria-label="Seções">
      {SECTIONS.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onGo(s.id)}
          aria-current={active === s.id ? 'true' : undefined}
          className={cn('relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors', active === s.id ? 'text-paper-fixed' : 'text-secondary hover:text-foreground')}
        >
          {active === s.id && <m.span layoutId="prisma-nav" className="absolute inset-0 rounded-full bg-(--demo-accent)" transition={springs.snappy} aria-hidden="true" />}
          <s.icon size={13} className="relative" aria-hidden="true" />
          <span className="relative hidden @md:inline">{s.label}</span>
        </button>
      ))}
    </nav>
  )
}
// @snippet:end

const IDS = SECTIONS.map((s) => s.id)

export default function Demo({ device }: DemoProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const active = useScrollSpy(scrollRef, IDS)
  const [values, setValues] = useState({ name: '', company: '', email: '', phone: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const go = (id: SectionId) => scrollRef.current?.querySelector<HTMLElement>(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const set = (field: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    if (!values.name.trim()) next.name = 'Informe seu nome.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Informe um e-mail válido.'
    if (values.message.trim().length < 10) next.message = 'Descreva a obra em pelo menos 10 caracteres.'
    setErrors(next)
    if (Object.keys(next).length) return
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setSent(true)
      setToast('Mensagem enviada')
    }, 600)
  }

  return (
    <div ref={scrollRef} className="relative h-full overflow-y-auto bg-background text-foreground" data-device={device}>
      <header className="sticky top-0 z-(--z-raised) flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur @md:px-6">
        <span className="font-display text-lg font-bold tracking-tight">Prisma</span>
        <SectionNav active={active} onGo={go} />
      </header>

      <section className="px-4 pb-10 pt-10 @md:px-6 @md:pt-14">
        <h1 className="max-w-lg text-3xl font-bold leading-[1.05] tracking-tight @md:text-4xl">Obras comerciais entregues no prazo, sem surpresas.</h1>
        <p className="mt-4 max-w-md text-sm text-secondary @md:text-base">Construção, reforma e gerenciamento de obras para empresas em Curitiba e região.</p>
        <DemoButton className="mt-6" onClick={() => go('contato')}>Solicitar orçamento</DemoButton>
        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
          {STATS.map((s) => (
            <div key={s.label}>
              <dt className="text-xl font-bold tabular-nums tracking-tight @md:text-2xl">{s.value}</dt>
              <dd className="text-xs text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="sobre" className="scroll-mt-14 border-t border-border bg-surface px-4 py-10 @md:px-6">
        <h2 className="text-xl font-bold tracking-tight">Sobre a Prisma</h2>
        <p className="mt-3 max-w-xl text-sm text-secondary">Fundada em 2008, a Prisma nasceu de uma equipe de engenheiros que queria tirar o improviso do canteiro de obras.</p>
        <p className="mt-2 max-w-xl text-sm text-secondary">Hoje atendemos indústrias, clínicas e redes de varejo com a mesma regra: cronograma aberto e um responsável por obra.</p>
        <ul className="mt-6 grid gap-4 @md:grid-cols-3">
          {VALUES.map((v) => (
            <li key={v.title} className="flex gap-3">
              <v.icon size={18} className="mt-0.5 shrink-0 text-(--demo-accent)" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">{v.title}</p>
                <p className="mt-0.5 text-xs text-muted">{v.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="servicos" className="scroll-mt-14 px-4 py-10 @md:px-6">
        <h2 className="text-xl font-bold tracking-tight">Serviços</h2>
        <div className="mt-5 grid gap-4 @md:grid-cols-3">
          {SERVICES.map((s) => (
            <article key={s.title} className="rounded-2xl border border-border bg-surface p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-(--demo-accent)/10 text-(--demo-accent)">
                <s.icon size={18} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold">{s.title}</p>
              <p className="mt-1 text-xs text-muted">{s.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="obras" className="scroll-mt-14 border-t border-border bg-surface px-4 py-10 @md:px-6">
        <h2 className="text-xl font-bold tracking-tight">Obras recentes</h2>
        <div className="mt-5 grid gap-4 @md:grid-cols-2">
          {WORKS.map((w) => (
            <article key={w.name} className="overflow-hidden rounded-2xl border border-border bg-background transition-transform duration-300 hover:-translate-y-0.5">
              <div className="aspect-[16/9]" style={{ background: art(w.stop, w.angle) }} aria-hidden="true" />
              <div className="flex items-center justify-between p-3">
                <div>
                  <p className="text-sm font-semibold">{w.name}</p>
                  <p className="text-xs text-muted">{w.city}</p>
                </div>
                <span className="font-mono text-xs tabular-nums text-muted">{w.year}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="contato" className="relative scroll-mt-14 px-4 py-10 @md:px-6">
        <div className="mx-auto max-w-lg">
          <h2 className="text-xl font-bold tracking-tight">Fale com um engenheiro</h2>
          <p className="mt-1 text-sm text-muted">Retornamos em até 1 dia útil com uma proposta inicial.</p>
          {sent ? (
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4" role="status">
              <CheckCircle2 size={22} className="shrink-0 text-(--demo-accent)" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Recebemos sua mensagem.</p>
                <p className="text-xs text-muted">Um engenheiro da Prisma entra em contato pelo e-mail informado.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 grid gap-3 @md:grid-cols-2" noValidate>
              <DemoInput label="Nome" value={values.name} onChange={set('name')} error={errors.name} />
              <DemoInput label="Empresa" value={values.company} onChange={set('company')} />
              <DemoInput label="E-mail" type="email" value={values.email} onChange={set('email')} error={errors.email} />
              <DemoInput label="Telefone" type="tel" value={values.phone} onChange={set('phone')} />
              <div className="flex flex-col gap-1.5 @md:col-span-2">
                <label htmlFor="prisma-msg" className="text-xs font-medium">Sobre a obra</label>
                <textarea id="prisma-msg" rows={3} value={values.message} onChange={set('message')} aria-invalid={errors.message ? true : undefined} className={cn('w-full rounded-lg border border-border bg-inset px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-(--demo-accent) focus:outline-none focus:ring-2 focus:ring-(--demo-accent)/20', errors.message && 'border-danger')} />
                {errors.message && <p className="text-xs text-danger" role="alert">{errors.message}</p>}
              </div>
              <DemoButton type="submit" className="@md:col-span-2" disabled={sending} aria-busy={sending}>
                {sending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : 'Enviar'}
              </DemoButton>
            </form>
          )}
        </div>
        <DemoToast message={toast} onDone={() => setToast(null)} />
      </section>

      <footer className="border-t border-border px-4 py-4 text-xs text-muted @md:px-6">Construtora Prisma. Curitiba, PR. CNPJ fictício para demonstração.</footer>
    </div>
  )
}
