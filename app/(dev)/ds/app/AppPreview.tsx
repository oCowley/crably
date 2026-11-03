'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { AlertCircle, CheckCircle2, Clock, Plus, ShoppingBag } from 'lucide-react'
import { CartProvider } from '@/contexts/CartContext'
import { AppShell } from '@/components/shell/AppShell'
import { customerNav } from '@/components/shell/nav.customer'
import { useCrumbs } from '@/components/shell/ShellHeaderContext'
import { CartButton } from '@/components/dashboard/CartButton'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { StatCard } from '@/components/ui/StatCard'
import { Tabs } from '@/components/ui/Tabs'
import { OrderCard, OrderCardSkeleton } from '@/components/projects/OrderCard'
import { PendingOrderRow } from '@/components/projects/PendingOrderRow'
import StageFlow from '@/components/projects/StageFlow'
import { CartItemCard } from '@/components/dashboard/CartItemCard'
import { OrderSummaryCard, type PaymentMethod } from '@/components/dashboard/OrderSummaryCard'
import { CardPaymentForm } from '@/components/dashboard/CardPaymentForm'
import { bestDiscount, cartTotals, parseCoupon } from '@/lib/order-pricing'
import type { CardFields } from '@/lib/card'
import ConfigurarPedidoModal from '@/components/dashboard/ConfigurarPedidoModal'
import PixPaymentModal from '@/components/dashboard/PixPaymentModal'
import { PortfolioSheet } from '@/components/dashboard/PortfolioSheet'
import { NewTicketModal } from '@/components/tickets/NewTicketModal'
import { TicketDetailModal } from '@/components/tickets/TicketDetailModal'
import { TicketRow } from '@/components/tickets/TicketRow'
import type { Ticket } from '@/lib/tickets'
import type { CartItem, DashboardOrder, Product, ProjectStage } from '@/types'

/* Instante fixo: evita divergência servidor/cliente nos textos relativos. */
const now = new Date('2026-10-13T09:00:00').getTime()
const daysAgo = (n: number) => new Date(now - n * 86_400_000)

function makeOrder(over: Partial<DashboardOrder>): DashboardOrder {
  return {
    id: 'ord_demo',
    userId: 'u_demo',
    assignedDevId: null,
    productName: 'Site Institucional',
    productType: 'institucional',
    projectName: 'Construtora Prisma',
    briefing: 'Site institucional com cinco páginas, foco em captação de leads e um portfólio de obras com filtros por cidade.',
    reference: 'https://exemplo.com',
    prazo: '14dias',
    price: 1497,
    checkoutId: 'chk_demo',
    deliveryUrl: null,
    createdAt: daysAgo(3),
    projectStage: 'em_desenvolvimento',
    meetLink: null,
    meetDate: null,
    deployUrl: null,
    devProgress: 0,
    revisionPaid: false,
    developmentStartedAt: null,
    ...over,
  }
}

const ORDERS: DashboardOrder[] = [
  makeOrder({ id: 'o1', projectStage: 'briefing', createdAt: daysAgo(1), projectName: 'Clínica Vitalis', productName: 'Landing Page' }),
  makeOrder({ id: 'o2', projectStage: 'em_desenvolvimento', devProgress: 2, deployUrl: 'prisma-preview.vercel.app', developmentStartedAt: daysAgo(2), prazo: '7dias', createdAt: daysAgo(5), price: 2245 }),
  makeOrder({ id: 'o3', projectStage: 'entregue', deliveryUrl: 'https://construtoraprisma.com.br', createdAt: daysAgo(20), projectName: 'Loja Aurora', productName: 'E-commerce', price: 2997 }),
]
const PENDING = makeOrder({ id: 'o4', projectStage: 'pending_payment', projectName: 'Portal Horizonte', productName: 'Blog', price: 997, createdAt: daysAgo(0) })

const CART: CartItem[] = [
  { id: 'c1', productName: 'Site Institucional', productType: 'p1', projectName: 'Construtora Prisma', briefing: 'Cinco páginas, portfólio de obras e formulário de orçamento.', reference: 'prisma.com.br', prazo: '7dias', basePrice: 1497, finalPrice: 2245.5 },
  { id: 'c2', productName: 'Landing Page', productType: 'p2', projectName: 'Clínica Vitalis', briefing: 'Página de captação para campanha de check-up.', reference: '', prazo: '14dias', basePrice: 997, finalPrice: 997 },
]

const TICKETS: Ticket[] = [
  { id: 'tk_8a7f2c1d', subject: 'Formulário de contato não envia', description: 'Ao clicar em enviar nada acontece.\nTestei no Chrome e no Safari.', category: 'problema_tecnico', status: 'aberto', priority: 'alta', orderId: 'o2', orderName: 'Site Institucional', date: daysAgo(0) },
  { id: 'tk_3b2e9f0a', subject: 'Trocar foto da equipe', description: 'Queremos atualizar a foto da seção Sobre.', category: 'entrega', status: 'em_andamento', priority: 'media', orderId: 'o3', orderName: 'E-commerce', date: daysAgo(2) },
  { id: 'tk_1c0d4e5b', subject: 'Dúvida sobre parcelamento', description: 'O pagamento no cartão pode ser em 3x?', category: 'pagamento', status: 'resolvido', priority: 'baixa', orderId: null, orderName: null, date: daysAgo(9) },
]

const PRODUCT: Product = {
  id: 'p1',
  name: 'Site Institucional',
  slug: 'site-institucional',
  price: 149700,
  description: 'Presença profissional com páginas de serviços, sobre e contato.',
  images: [],
  references: [
    { title: 'Example', url: 'https://example.com' },
    { title: 'Crably', url: 'https://crably.com.br' },
  ],
}

const FLOW_STAGES: { value: ProjectStage; label: string }[] = [
  { value: 'briefing', label: 'Briefing' },
  { value: 'em_desenvolvimento', label: 'Dev' },
  { value: 'em_revisao', label: 'Revisão' },
  { value: 'aguardando_dominio', label: 'Domínio' },
  { value: 'entregue', label: 'Entregue' },
]

// PNG 1x1 só para o layout do QR
const FAKE_QR = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

function Preview() {
  /* ?hero=1: só a lista de projetos, limpa, para a captura da imagem do hero. */
  const hero = useSearchParams().get('hero') === '1'
  useCrumbs(hero ? [{ label: 'Meus projetos' }] : [{ label: 'Meus projetos', href: '/ds/app' }, { label: 'Construtora Prisma' }])
  const [flowStage, setFlowStage] = useState<ProjectStage>('em_desenvolvimento')
  const [method, setMethod] = useState<PaymentMethod>('pix')
  const [configOpen, setConfigOpen] = useState(false)
  const [pixOpen, setPixOpen] = useState(false)
  const [portfolioOpen, setPortfolioOpen] = useState(false)
  const [newTicketOpen, setNewTicketOpen] = useState(false)
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [ticketOpen, setTicketOpen] = useState(false)

  const flowOrder = makeOrder({
    projectStage: flowStage,
    devProgress: 3,
    deployUrl: 'prisma-preview.vercel.app',
    developmentStartedAt: daysAgo(2),
    deliveryUrl: flowStage === 'entregue' ? 'https://construtoraprisma.com.br' : null,
    meetDate: flowStage !== 'briefing' ? 'Terça, 14/10 às 10:00' : null,
  })

  if (hero) {
    return (
      <div className="space-y-8">
        <PageHeader
          title="Meus projetos"
          description="Acompanhe o andamento dos seus pedidos em tempo real."
          actions={
            <Button variant="secondary" iconLeft={ShoppingBag}>
              Contratar outro site
            </Button>
          }
        />
        <section className="space-y-3" aria-label="Aguardando confirmação de pagamento">
          <p className="type-label text-muted">Aguardando confirmação de pagamento</p>
          <PendingOrderRow order={PENDING} verifying={false} onVerify={() => undefined} />
        </section>
        <div className="space-y-4">
          {ORDERS.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-12">
      <section className="space-y-6" data-section="projetos">
        <PageHeader
          eyebrow="Preview"
          title="Meus projetos"
          description="OrderCard, PendingOrderRow e skeleton."
          actions={
            <Button variant="secondary" iconLeft={ShoppingBag} onClick={() => setPortfolioOpen(true)}>
              Abrir portfólio
            </Button>
          }
        />
        <PendingOrderRow order={PENDING} verifying={false} onVerify={() => undefined} />
        <div className="space-y-4">
          {ORDERS.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
          <OrderCardSkeleton />
        </div>
      </section>

      <section className="space-y-6" data-section="fluxo">
        <PageHeader
          title="Fluxo do projeto"
          description="Accordion das etapas com a etapa ativa escolhida abaixo."
          meta={<Tabs<ProjectStage> value={flowStage} onChange={setFlowStage} variant="pill" size="sm" items={FLOW_STAGES} />}
        />
        <div className="bento-card px-5 pb-4 pt-6">
          <ProjectStageStrip current={flowStage} labels="all" className="hidden sm:block" />
          <ProjectStageStrip current={flowStage} size="sm" labels="current" className="sm:hidden" />
        </div>
        <StageFlow key={flowStage} order={flowOrder} />
      </section>

      <section className="space-y-6" data-section="carrinho">
        <PageHeader
          title="Carrinho"
          description="CartItemCard e OrderSummaryCard."
          actions={
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setConfigOpen(true)}>
                Configurar pedido
              </Button>
              <Button variant="secondary" onClick={() => setPixOpen(true)}>
                Modal PIX
              </Button>
            </div>
          }
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {CART.map((item) => (
              <CartItemCard key={item.id} item={item} onEdit={() => setConfigOpen(true)} onRemove={() => undefined} />
            ))}
          </div>
          <PreviewCheckout method={method} onMethodChange={setMethod} />
        </div>
      </section>

      <section className="space-y-6" data-section="tickets">
        <PageHeader
          title="Suporte"
          description="StatCard, TicketRow e modais."
          actions={
            <Button iconLeft={Plus} onClick={() => setNewTicketOpen(true)}>
              Abrir chamado
            </Button>
          }
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Abertos" value={1} tone="brand" icon={AlertCircle} />
          <StatCard label="Em andamento" value={1} tone="ink" icon={Clock} />
          <StatCard label="Resolvidos" value={1} tone="success" icon={CheckCircle2} />
        </div>
        <Card padding="none" className="overflow-hidden">
          <ul className="divide-y divide-border">
            {TICKETS.map((t) => (
              <li key={t.id}>
                <TicketRow
                  ticket={t}
                  onClick={() => {
                    setTicket(t)
                    setTicketOpen(true)
                  }}
                />
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <ConfigurarPedidoModal open={configOpen} productName="Site Institucional" productType="p1" basePrice={1497} onClose={() => setConfigOpen(false)} onConfirm={() => setConfigOpen(false)} />
      <PixPaymentModal open={pixOpen} paymentId="pay_demo" qrCodeImage={FAKE_QR} copiaECola="00020126580014br.gov.bcb.pix0136demo-copia-e-cola-crably-0000000000005204000053039865802BR" onClose={() => setPixOpen(false)} onPaid={() => setPixOpen(false)} />
      <PortfolioSheet product={PRODUCT} open={portfolioOpen} isFirstPurchase onClose={() => setPortfolioOpen(false)} onAddToCart={() => setConfigOpen(true)} />
      <NewTicketModal open={newTicketOpen} onClose={() => setNewTicketOpen(false)} orders={[{ id: 'o2', name: 'Site Institucional' }]} saving={false} onSave={() => setNewTicketOpen(false)} />
      <TicketDetailModal open={ticketOpen} onClose={() => setTicketOpen(false)} ticket={ticket} />
    </div>
  )
}

export default function AppPreview() {
  return (
    <CartProvider>
      <AppShell config={customerNav} headerRight={<CartButton />}>
        <Preview />
      </AppShell>
    </CartProvider>
  )
}

/** Checkout de exemplo (1ª compra + cupom), com o formulário de cartão real. */
function PreviewCheckout({ method, onMethodChange }: { method: PaymentMethod; onMethodChange: (m: PaymentMethod) => void }) {
  const [coupon, setCoupon] = useState<string | null>(null)
  const [card, setCard] = useState<CardFields>({ number: '', holderName: '', expiry: '', ccv: '' })
  const [installments, setInstallments] = useState(1)
  const discount = bestDiscount(parseCoupon(coupon), true)
  const totals = cartTotals(CART.map((i) => i.finalPrice), discount)
  return (
    <OrderSummaryCard
      subtotal={totals.subtotal}
      discount={discount}
      discountAmount={totals.discountAmount}
      total={totals.total}
      checkingDiscount={false}
      couponCode={coupon}
      onCouponChange={setCoupon}
      paymentMethod={method}
      onPaymentMethodChange={onMethodChange}
      cardForm={
        <CardPaymentForm value={card} onChange={setCard} installments={installments} onInstallmentsChange={setInstallments} total={totals.total} errors={{}} />
      }
      onCheckout={() => undefined}
      loading={false}
      canCheckout
      missingHint={null}
      error={null}
    />
  )
}
