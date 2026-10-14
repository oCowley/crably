'use client'

import { useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { CheckCircle2, LoaderCircle, Moon, Sun } from 'lucide-react'
import { springs } from '@/lib/motion'
import { DemoButton, DemoToast } from '../primitives'
import type { DemoProps } from '../types'
import { PALETTES, PROJECTS, STEPS, art, type Theme } from './data'

type Errors = Partial<Record<'name' | 'email' | 'message', string>>

const FIELD = 'h-10 w-full rounded-lg border border-(--d-border) bg-(--d-surface) px-3 text-sm text-(--d-fg) placeholder:text-(--d-muted) focus:border-(--demo-accent) focus:outline-none focus:ring-2 focus:ring-(--demo-accent)/20'

// @snippet:start
/** Tema local do site: variáveis CSS no root do demo, sem tocar no tema da página. */
function useLocalTheme() {
  const [theme, setTheme] = useState<Theme>('light')
  const style = PALETTES[theme] as CSSProperties
  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'))
  return { theme, style, toggle }
}

/** Validação inline: erros ficam abaixo do campo e somem quando o usuário corrige. */
function validate(values: { name: string; email: string; message: string }): Errors {
  const errors: Errors = {}
  if (!values.name.trim()) errors.name = 'Informe seu nome.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Informe um e-mail válido.'
  if (values.message.trim().length < 10) errors.message = 'Conte um pouco mais (mínimo de 10 caracteres).'
  return errors
}

function ContactForm({ onSent }: { onSent: () => void }) {
  const [values, setValues] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [sending, setSending] = useState(false)

  const set = (field: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = validate(values)
    setErrors(next)
    if (Object.keys(next).length) return
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setValues({ name: '', email: '', message: '' })
      onSent()
    }, 600)
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {(['name', 'email'] as const).map((field) => (
        <div key={field} className="flex flex-col gap-1.5">
          <label className="text-xs font-medium" htmlFor={`norte-${field}`}>{field === 'name' ? 'Nome' : 'E-mail'}</label>
          <input id={`norte-${field}`} type={field === 'email' ? 'email' : 'text'} value={values[field]} onChange={set(field)} className={FIELD} aria-invalid={errors[field] ? true : undefined} />
          {errors[field] && <p className="text-xs text-danger" role="alert">{errors[field]}</p>}
        </div>
      ))}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" htmlFor="norte-message">Mensagem</label>
        <textarea id="norte-message" rows={3} value={values.message} onChange={set('message')} className={`${FIELD} h-auto py-2`} aria-invalid={errors.message ? true : undefined} />
        {errors.message && <p className="text-xs text-danger" role="alert">{errors.message}</p>}
      </div>
      <DemoButton type="submit" className="w-full" disabled={sending} aria-busy={sending}>
        {sending ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : 'Enviar mensagem'}
      </DemoButton>
    </form>
  )
}
// @snippet:end

export default function Demo({ device }: DemoProps) {
  const { theme, style, toggle } = useLocalTheme()
  const [toast, setToast] = useState<string | null>(null)
  const projectsRef = useRef<HTMLElement>(null)
  const processRef = useRef<HTMLElement>(null)
  const contactRef = useRef<HTMLElement>(null)

  const go = (ref: React.RefObject<HTMLElement | null>) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="min-h-full bg-(--d-bg) text-(--d-fg) transition-colors duration-300" style={style} data-device={device} data-theme={theme}>
      <header className="sticky top-0 z-(--z-raised) flex h-14 items-center justify-between border-b border-(--d-border) bg-(--d-bg)/90 px-4 backdrop-blur @md:px-6">
        <span className="font-display text-lg font-bold tracking-tight">Studio Norte</span>
        <nav className="hidden items-center gap-5 text-sm text-(--d-muted) @md:flex" aria-label="Seções">
          <button type="button" onClick={() => go(projectsRef)} className="hover:text-(--d-fg)">Projetos</button>
          <button type="button" onClick={() => go(processRef)} className="hover:text-(--d-fg)">Processo</button>
          <button type="button" onClick={() => go(contactRef)} className="hover:text-(--d-fg)">Contato</button>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggle} className="flex h-8 w-8 items-center justify-center rounded-full border border-(--d-border) text-(--d-muted) transition-colors hover:text-(--d-fg)" aria-label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}>
            <AnimatePresence mode="wait" initial={false}>
              <m.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={springs.snappy} className="flex">
                {theme === 'light' ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
              </m.span>
            </AnimatePresence>
          </button>
          <DemoButton size="sm" onClick={() => go(contactRef)}>Fale com a gente</DemoButton>
        </div>
      </header>

      <section className="grid gap-8 px-4 pb-12 pt-10 @md:grid-cols-[1.1fr_0.9fr] @md:items-center @md:px-6 @md:pt-14">
        <div>
          <h1 className="text-3xl font-bold leading-[1.05] tracking-tight @md:text-4xl">Arquitetura que respira o lugar onde você vive.</h1>
          <p className="mt-4 max-w-md text-sm text-(--d-muted) @md:text-base">Projetos residenciais e comerciais em Santa Catarina, do primeiro desenho à entrega da obra.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <DemoButton onClick={() => go(contactRef)}>Pedir orçamento</DemoButton>
            <DemoButton variant="outline" onClick={() => go(projectsRef)}>Ver projetos</DemoButton>
          </div>
        </div>
        <div className="relative hidden aspect-[4/3] @md:block" aria-hidden="true">
          <div className="absolute inset-0 rounded-2xl" style={{ background: art(30, 150) }} />
          <div className="absolute bottom-6 left-6 h-2/5 w-2/5 rounded-xl border border-(--d-border) bg-(--d-surface)" />
          <div className="absolute right-6 top-6 h-1/3 w-1/4 rounded-xl bg-(--demo-accent)/30" />
        </div>
      </section>

      <section ref={projectsRef} className="scroll-mt-14 px-4 py-10 @md:px-6">
        <h2 className="text-xl font-bold tracking-tight">Projetos recentes</h2>
        <div className="mt-5 grid gap-4 @md:grid-cols-3">
          {PROJECTS.map((p) => (
            <article key={p.name} className="overflow-hidden rounded-2xl border border-(--d-border) bg-(--d-surface)">
              <div className="aspect-[4/3]" style={{ background: art(p.stop, p.angle) }} aria-hidden="true" />
              <div className="p-3">
                <p className="text-sm font-semibold">{p.name}</p>
                <p className="text-xs text-(--d-muted)">{p.city}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section ref={processRef} className="scroll-mt-14 border-y border-(--d-border) bg-(--d-surface) px-4 py-10 @md:px-6">
        <h2 className="text-xl font-bold tracking-tight">Como trabalhamos</h2>
        <ol className="mt-5 grid gap-4 @md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--demo-accent) text-sm font-bold text-paper-fixed">{i + 1}</span>
              <div>
                <p className="text-sm font-semibold">{s.title}</p>
                <p className="mt-0.5 text-xs text-(--d-muted)">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section ref={contactRef} className="relative scroll-mt-14 px-4 py-10 @md:px-6">
        <div className="mx-auto max-w-md">
          <h2 className="text-xl font-bold tracking-tight">Vamos conversar sobre o seu projeto</h2>
          <p className="mt-1 text-sm text-(--d-muted)">Respondemos em até 1 dia útil.</p>
          <div className="mt-5">
            <ContactForm onSent={() => setToast('Mensagem enviada. Respondemos em até 1 dia útil.')} />
          </div>
        </div>
        <DemoToast message={toast} onDone={() => setToast(null)} />
      </section>

      <footer className="flex items-center justify-between border-t border-(--d-border) px-4 py-4 text-xs text-(--d-muted) @md:px-6">
        <span>Studio Norte</span>
        <span className="flex items-center gap-1"><CheckCircle2 size={12} aria-hidden="true" />Florianópolis, SC</span>
      </footer>
    </div>
  )
}
