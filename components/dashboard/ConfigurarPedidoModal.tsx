'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight, ArrowUpRight, BarChart2, Check, ClipboardList, Clock, Palette, PenLine,
  Search, Tag, TrendingUp, Video, Wrench, X, Zap, type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Sticker } from '@/components/ui/Sticker'
import { Textarea } from '@/components/ui/Textarea'
import { whatsappUrl } from '@/lib/constants'
import { formatBRL } from '@/lib/money'
import { cn } from '@/lib/cn'

// ─── cupons ──────────────────────────────────────────────────────────────────

// PRIMEIRACOMPRA não é cupom: o desconto de primeira compra é automático no carrinho
const VALID_COUPONS: Record<string, number> = {
  CRABLY10: 10,
  CRABLY20: 20,
}

function parseCoupon(code: string): { code: string; pct: number } | null {
  const key = code.trim().toUpperCase()
  const pct = VALID_COUPONS[key]
  return pct ? { code: key, pct } : null
}

// ─── adicionais ──────────────────────────────────────────────────────────────

const ADDONS = [
  { id: 'seo', icon: Search, label: 'SEO On-page', description: 'Títulos, meta tags e estrutura otimizados para o Google', price: 297 },
  { id: 'copy', icon: PenLine, label: 'Copywriting', description: 'Textos persuasivos escritos por redator especializado', price: 497 },
  { id: 'analytics', icon: BarChart2, label: 'Pixel e Analytics', description: 'Meta Pixel, Google Analytics 4 e Tag Manager configurados', price: 147 },
  { id: 'form', icon: ClipboardList, label: 'Formulário avançado', description: 'Integração com e-mail marketing e notificações automáticas', price: 197 },
  { id: 'brand', icon: Palette, label: 'Identidade visual', description: 'Logo, paleta de cores e tipografia entregues em arquivo', price: 497 },
] as const

type AddonId = (typeof ADDONS)[number]['id']

// ─── serviços sob consulta (fora do checkout, conversa no WhatsApp) ──────────

const CONSULT_SERVICES = [
  {
    id: 'manutencao',
    icon: Wrench,
    label: 'Manutenção do site',
    description: 'Atualizações de conteúdo, ajustes e monitoramento contínuo',
    message: 'Olá! Tenho interesse no serviço de manutenção de site da Crably. Podem me passar mais detalhes?',
  },
  {
    id: 'trafego',
    icon: TrendingUp,
    label: 'Gestão de tráfego',
    description: 'Campanhas no Google e Meta Ads para atrair clientes',
    message: 'Olá! Tenho interesse em gestão de tráfego com a Crably. Podem me passar mais detalhes?',
  },
] as const

// ─── tipos ───────────────────────────────────────────────────────────────────

export interface ConfirmData {
  projectName: string
  briefing: string
  reference: string
  prazo: '14dias' | '7dias'
  extraMeeting: boolean
  selectedAddons: AddonId[]
  couponCode?: string
  discountPct?: number
  finalPrice: number
}

interface Props {
  open: boolean
  productName: string
  productType: string
  /** Em reais. */
  basePrice: number
  initialCoupon?: string
  initialData?: Partial<ConfirmData>
  onClose: () => void
  onConfirm: (data: ConfirmData) => void
}

// ─── peças locais ────────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="type-label mb-3 text-muted">{children}</p>
}

function Tile({ active, onClick, className, children }: { active: boolean; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'press w-full rounded-xl border p-3 text-left transition-colors',
        active ? 'border-brand bg-brand/10' : 'border-border bg-surface hover:border-border-strong',
        className
      )}
    >
      {children}
    </button>
  )
}

function CheckMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
        checked ? 'border-brand bg-brand text-on-brand' : 'border-border-strong bg-elevated'
      )}
    >
      {checked && <Check size={11} strokeWidth={3} />}
    </span>
  )
}

function Row({ label, value, tone }: { label: ReactNode; value: ReactNode; tone?: 'success' }) {
  return (
    <div className={cn('flex items-center justify-between gap-3 text-xs', tone === 'success' ? 'text-success' : 'text-muted')}>
      <span className="min-w-0 truncate">{label}</span>
      <span className={cn('shrink-0 tabular-nums', tone === 'success' ? 'font-semibold' : 'text-secondary')}>{value}</span>
    </div>
  )
}

// ─── formulário (remonta a cada abertura, estado sempre limpo) ───────────────

function PedidoForm({
  productName,
  basePrice,
  initialCoupon,
  initialData,
  onConfirm,
}: Pick<Props, 'productName' | 'basePrice' | 'initialCoupon' | 'initialData' | 'onConfirm'>) {
  const [projectName, setProjectName] = useState(initialData?.projectName ?? '')
  const [briefing, setBriefing] = useState(initialData?.briefing ?? '')
  const [reference, setReference] = useState(initialData?.reference ?? '')
  const [prazo, setPrazo] = useState<'14dias' | '7dias'>(initialData?.prazo ?? '14dias')
  const [extraMeeting, setExtraMeeting] = useState(initialData?.extraMeeting ?? false)
  const [selectedAddons, setSelectedAddons] = useState<Set<AddonId>>(new Set((initialData?.selectedAddons ?? []) as AddonId[]))

  const autoCoupon = initialCoupon ? parseCoupon(initialCoupon) : null
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; pct: number; auto: boolean } | null>(
    autoCoupon ? { ...autoCoupon, auto: true } : null
  )
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')

  function toggleAddon(id: AddonId) {
    setSelectedAddons((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function applyCouponCode() {
    setCouponError('')
    const result = parseCoupon(couponInput)
    if (!result) {
      setCouponError('Cupom inválido ou expirado.')
      return
    }
    setAppliedCoupon({ ...result, auto: false })
    setCouponInput('')
  }

  function removeCoupon() {
    setAppliedCoupon(null)
    setCouponInput('')
    setCouponError('')
  }

  // ── preço ──
  const expressAdd = prazo === '7dias' ? Math.round(basePrice * 0.5) : 0
  const meetingAdd = extraMeeting ? 150 : 0
  const addonsTotal = ADDONS.filter((a) => selectedAddons.has(a.id)).reduce((s, a) => s + a.price, 0)
  const subtotal = basePrice + expressAdd + meetingAdd + addonsTotal
  // arredonda em centavos: arredondar em reais zera o desconto em preços baixos
  const discount = appliedCoupon ? Math.round(subtotal * appliedCoupon.pct) / 100 : 0
  const finalPrice = subtotal - discount

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onConfirm({
      projectName,
      briefing,
      reference,
      prazo,
      extraMeeting,
      selectedAddons: [...selectedAddons],
      couponCode: appliedCoupon?.code,
      discountPct: appliedCoupon?.pct,
      finalPrice,
    })
  }

  const PRAZOS: { value: '14dias' | '7dias'; icon: LucideIcon; title: string; sub: string; extra: number }[] = [
    { value: '14dias', icon: Clock, title: '14 dias', sub: 'Padrão', extra: 0 },
    { value: '7dias', icon: Zap, title: '7 dias', sub: 'Express', extra: Math.round(basePrice * 0.5) },
  ]

  return (
    <form id="pedido-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
      {/* ── esquerda: projeto (fica fixa enquanto as opções rolam) ── */}
      <div className="space-y-5 p-6 lg:sticky lg:top-0 lg:self-start lg:border-r lg:border-border">
        <SectionLabel>Sobre o projeto</SectionLabel>

        <Field label="Nome do projeto" required>
          <Input required value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Ex.: Site da minha empresa" />
        </Field>

        <Field label="Briefing" required hint="Público-alvo, objetivos, estilo visual, cores preferidas.">
          <Textarea required value={briefing} onChange={(e) => setBriefing(e.target.value)} rows={7} placeholder="Descreva o projeto com o máximo de detalhes que conseguir." />
        </Field>

        <Field label="URL de referência" hint="Algum site que você gosta e serve de inspiração.">
          <Input type="text" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="exemplo.com ou o nome de um site" />
        </Field>
      </div>

      {/* ── direita: opções e preço ── */}
      <aside className="flex flex-col gap-6 border-t border-border p-6 lg:border-t-0">
        <div>
          <SectionLabel>Prazo de entrega</SectionLabel>
          <div className="grid grid-cols-2 gap-2.5">
            {PRAZOS.map((opt) => {
              const active = prazo === opt.value
              return (
                <Tile key={opt.value} active={active} onClick={() => setPrazo(opt.value)} className="flex flex-col gap-1">
                  <opt.icon size={14} className={active ? 'text-brand' : 'text-muted'} aria-hidden="true" />
                  <span className="mt-0.5 text-sm font-bold leading-none text-foreground">{opt.title}</span>
                  <span className="type-small text-muted">{opt.sub}</span>
                  {opt.extra > 0 && <span className="type-small mt-0.5 font-semibold text-brand-ink">+{formatBRL(opt.extra)}</span>}
                </Tile>
              )
            })}
          </div>
        </div>

        <div>
          <SectionLabel>Reuniões de alinhamento</SectionLabel>
          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-success/30 bg-success/15 text-success" aria-hidden="true">
                <Check size={11} strokeWidth={3} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground">1ª reunião</p>
                <p className="type-small text-muted">Cortesia, inclusa no pedido</p>
              </div>
              <span className="shrink-0 text-xs font-semibold text-success">Grátis</span>
            </div>

            <Tile active={extraMeeting} onClick={() => setExtraMeeting((v) => !v)} className="flex items-center gap-3">
              <CheckMark checked={extraMeeting} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Video size={11} className="shrink-0" aria-hidden="true" />
                  Reunião adicional
                </p>
                <p className="type-small mt-0.5 text-muted">Sessão extra de alinhamento por videoconferência</p>
              </div>
              <span className={cn('shrink-0 text-xs font-semibold', extraMeeting ? 'text-brand-ink' : 'text-muted')}>+R$ 150</span>
            </Tile>
          </div>
        </div>

        <div>
          <SectionLabel>Adicionais</SectionLabel>
          <div className="space-y-2">
            {ADDONS.map((addon) => {
              const active = selectedAddons.has(addon.id)
              return (
                <Tile key={addon.id} active={active} onClick={() => toggleAddon(addon.id)} className="flex items-start gap-3">
                  <CheckMark checked={active} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <addon.icon size={11} className={active ? 'text-brand' : 'text-muted'} aria-hidden="true" />
                      <span className="text-xs font-semibold text-foreground">{addon.label}</span>
                    </div>
                    <p className="type-small mt-0.5 leading-relaxed text-muted">{addon.description}</p>
                  </div>
                  <span className={cn('mt-0.5 shrink-0 text-xs font-semibold', active ? 'text-brand-ink' : 'text-muted')}>+{formatBRL(addon.price)}</span>
                </Tile>
              )
            })}
          </div>
        </div>

        <div>
          <SectionLabel>Serviços sob consulta</SectionLabel>
          <div className="space-y-2">
            {CONSULT_SERVICES.map((service) => (
              <a
                key={service.id}
                href={whatsappUrl(service.message)}
                target="_blank"
                rel="noopener noreferrer"
                className="group press flex w-full items-start gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:border-border-strong"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border-strong bg-elevated text-muted" aria-hidden="true">
                  <service.icon size={11} />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-semibold text-foreground">{service.label}</span>
                  <p className="type-small mt-0.5 leading-relaxed text-muted">{service.description}</p>
                </div>
                <span className="mt-0.5 flex shrink-0 items-center gap-0.5 text-xs font-semibold text-success">
                  Consultar
                  <ArrowUpRight size={11} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
          <p className="type-small mt-2 text-muted">Conversamos pelo WhatsApp para montar um plano sob medida.</p>
        </div>

        <div>
          <SectionLabel>Cupom de desconto</SectionLabel>
          {appliedCoupon ? (
            <div
              className={cn(
                'flex items-center justify-between rounded-xl border p-3',
                appliedCoupon.auto ? 'border-success/25 bg-success/10' : 'border-brand/25 bg-brand/10'
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <Tag size={13} className={cn('shrink-0', appliedCoupon.auto ? 'text-success' : 'text-brand')} aria-hidden="true" />
                <div className="min-w-0">
                  <p className={cn('font-mono text-xs font-bold', appliedCoupon.auto ? 'text-success' : 'text-brand-ink')}>{appliedCoupon.code}</p>
                  <p className="type-small text-muted">
                    {appliedCoupon.auto ? 'Aplicado automaticamente' : 'Aplicado'}, {appliedCoupon.pct}% off
                  </p>
                </div>
              </div>
              <button type="button" onClick={removeCoupon} className="press shrink-0 rounded-md p-1 text-muted transition-colors hover:text-foreground" aria-label="Remover cupom">
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase())
                    setCouponError('')
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      applyCouponCode()
                    }
                  }}
                  placeholder="CÓDIGO DO CUPOM"
                  size="sm"
                  mono
                  invalid={Boolean(couponError)}
                  aria-label="Código do cupom"
                  className="uppercase"
                />
                <Button type="button" size="sm" variant="secondary" onClick={applyCouponCode} disabled={!couponInput.trim()}>
                  Aplicar
                </Button>
              </div>
              {couponError && (
                <p className="type-small text-danger" role="alert">
                  {couponError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* resumo */}
        <div className="mt-auto space-y-2 border-t border-border pt-4">
          <Row label={productName} value={formatBRL(basePrice)} />
          {expressAdd > 0 && <Row label="Express (7 dias)" value={`+${formatBRL(expressAdd)}`} />}
          {meetingAdd > 0 && <Row label="Reunião adicional" value={`+${formatBRL(meetingAdd)}`} />}
          {ADDONS.filter((a) => selectedAddons.has(a.id)).map((a) => (
            <Row key={a.id} label={a.label} value={`+${formatBRL(a.price)}`} />
          ))}
          {discount > 0 && (
            <Row
              tone="success"
              label={
                <span className="flex items-center gap-1">
                  <Tag size={10} aria-hidden="true" />
                  Cupom {appliedCoupon?.code} ({appliedCoupon?.pct}% off)
                </span>
              }
              value={`-${formatBRL(discount)}`}
            />
          )}
          <div className="flex items-end justify-between gap-3 border-t border-border pt-3">
            <span className="text-sm font-semibold text-foreground">Total</span>
            <div className="text-right">
              {discount > 0 && <p className="type-small text-muted line-through">{formatBRL(subtotal)}</p>}
              <Sticker tone="sun" size="lg" className="font-display text-lg">
                {formatBRL(finalPrice)}
              </Sticker>
            </div>
          </div>
        </div>
      </aside>
    </form>
  )
}

// ─── componente ──────────────────────────────────────────────────────────────

/**
 * Configuração do pedido (prazo, reuniões, adicionais, cupom). O formulário vive
 * dentro do Modal, então remonta limpo a cada abertura e a matemática do preço
 * é a mesma do fluxo original.
 */
export default function ConfigurarPedidoModal({ open, productName, basePrice, initialCoupon, initialData, onClose, onConfirm }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      flush
      title="Configurar pedido"
      description={productName}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="pedido-form" iconRight={ArrowRight}>
            {initialData ? 'Salvar alterações' : 'Adicionar ao carrinho'}
          </Button>
        </>
      }
    >
      <PedidoForm productName={productName} basePrice={basePrice} initialCoupon={initialCoupon} initialData={initialData} onConfirm={onConfirm} />
    </Modal>
  )
}
