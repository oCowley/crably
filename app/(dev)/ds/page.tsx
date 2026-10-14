import { notFound } from 'next/navigation'
import {
  AlertTriangle,
  Clock,
  Inbox,
  Rocket,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Dot } from '@/components/ui/Dot'
import { EmptyState } from '@/components/ui/EmptyState'
import { HudFrame } from '@/components/ui/HudFrame'
import { IconTile } from '@/components/ui/IconTile'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProgressSteps } from '@/components/ui/ProgressSteps'
import { ProjectStageStrip } from '@/components/ui/ProjectStageStrip'
import { Skeleton, SkeletonTable } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Sticker } from '@/components/ui/Sticker'
import { Avatar } from '@/components/ui/Avatar'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table'
import ThemeToggle from '@/components/ui/ThemeToggle'
import { STAGE_ORDER } from '@/lib/project-stages'
import { DemoFrame } from '@/components/demos/DemoFrame'
import { DEMO_KEYS, DEMOS } from '@/components/demos/registry'
import DsPlayground from './DsPlayground'

export const metadata = { title: 'Design System v3', robots: { index: false, follow: false } }

function Section({ title, children, note }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5">
      <div>
        <h2 className="type-h3 text-foreground">{title}</h2>
        {note && <p className="type-body-sm text-muted mt-1">{note}</p>}
      </div>
      {children}
    </section>
  )
}

/** Showcase interno do design system v3 "Signal". 404 em produção. */
export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') notFound()

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-6 py-12 space-y-16">
        <PageHeader
          eyebrow="Design System v3"
          title="Signal: tokens e componentes"
          description="Base tech escura, glass em duas camadas, stickers neo-brutais. brand = ação, cobalt = tech/nossa vez, sun = dinheiro/sua vez."
          actions={<ThemeToggle />}
          meta={
            <>
              <Sticker tone="sun" size="sm">15% OFF</Sticker>
              <Sticker tone="cobalt" size="sm">14 dias úteis</Sticker>
              <Sticker tone="ink" size="sm">Preço fixo</Sticker>
            </>
          }
        />

        <Section title="Tipografia" note="Tracking negativo cresce com o tamanho; mono labels com tracking positivo.">
          <div className="space-y-3">
            <p className="type-display text-foreground">Seu site no ar em até 2 semanas.</p>
            <p className="type-h1 text-foreground">Título H1 com Space Grotesk</p>
            <p className="type-h2 text-foreground">Título H2 de seção</p>
            <p className="type-h3 text-foreground">Título H3 de card</p>
            <p className="type-body text-secondary max-w-prose">
              Corpo de texto em Geist, leading 1.6. Modelos prontos para empresas B2B com preço fixo, sem reunião de
              orçamento e entrega em até 14 dias úteis.
            </p>
            <p className="type-label text-muted">Label mono uppercase</p>
            <p className="type-kpi text-foreground">R$ 8.283</p>
          </div>
        </Section>

        <Section title="Stickers" note="Acentos neo-brutais: borda ink, sombra dura, cor chapada. Um por componente, no máximo um inclinado por região.">
          <div className="flex flex-wrap items-center gap-4">
            <Sticker tone="sun" size="sm">-15% na 1ª compra</Sticker>
            <Sticker tone="cobalt" size="sm" icon={Zap}>Ao vivo</Sticker>
            <Sticker tone="ink" size="sm">Novo</Sticker>
            <Sticker tone="surface" size="md">R$ 1.200</Sticker>
            <Sticker tone="sun" size="md" tilt={-2}>15% OFF</Sticker>
            <Sticker tone="cobalt" size="md" tilt={2}>Entrega em 14 dias</Sticker>
            <Sticker tone="brand" size="lg" icon={Rocket}>Etapa atual</Sticker>
            <Sticker tone="success" size="md">Entregue</Sticker>
            <Sticker tone="danger" size="md">Atrasado</Sticker>
          </div>
          <Sticker tone="sun" size="xl" as="div" className="max-w-md gap-3">
            <Sparkles size={20} className="shrink-0" />
            <span className="font-semibold text-sm leading-snug">
              Sticker XL para callouts: texto em várias linhas, sem truncar.
            </span>
          </Sticker>
        </Section>

        <Section title="Botões" note="Feedback no pointer-down (press), loading preserva largura, href vira Link.">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primário</Button>
            <Button variant="secondary">Secundário</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Excluir</Button>
            <Button variant="sticker" tone="sun">Sticker sun</Button>
            <Button variant="sticker" tone="cobalt">Sticker cobalt</Button>
            <Button variant="sticker" tone="ink">Sticker ink</Button>
            <Button variant="sticker" tone="surface">Sticker surface</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" iconLeft={Rocket}>Pequeno</Button>
            <Button size="md" iconRight={Rocket}>Médio</Button>
            <Button size="lg">Grande</Button>
            <Button size="xl" className="cta-glow">Extra grande</Button>
            <Button size="icon" variant="secondary" aria-label="Ícone"><Rocket size={18} /></Button>
            <Button loading>Carregando</Button>
            <Button disabled>Desabilitado</Button>
            <Button href="/" variant="secondary">Link interno</Button>
            <Button href="https://crably.com.br" external variant="ghost">Externo</Button>
          </div>
        </Section>

        <Section title="Badges e status" note="Pill suave para estado; sticker para destaque forte.">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">Brand</Badge>
            <Badge tone="cobalt" dot="pulse">Cobalt ao vivo</Badge>
            <Badge tone="sun">Sun</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="danger">Danger</Badge>
            <Badge tone="neutral" mono>Mono</Badge>
            <Badge tone="cobalt" size="sm" icon={Clock}>Com ícone</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {STAGE_ORDER.map((stage) => (
              <StatusBadge key={stage} stage={stage} />
            ))}
            <StatusBadge stage="em_revisao" revisionPaid />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-2 text-sm text-secondary"><Dot tone="success" pulse /> Online</span>
            <span className="flex items-center gap-2 text-sm text-secondary"><Dot tone="sun" /> Ocupado</span>
            <span className="flex items-center gap-2 text-sm text-secondary"><Dot tone="neutral" /> Offline</span>
            <IconTile icon={Rocket} tone="brand" />
            <IconTile icon={Zap} tone="cobalt" />
            <IconTile icon={Sparkles} tone="sun" sticker />
            <IconTile icon={Users} tone="neutral" size="lg" />
            <Avatar name="Oliver Cowley" status="online" />
            <Avatar name="Guilherme Souza" size="sm" />
            <Avatar name="Gustavo Lima" size="lg" status="busy" />
          </div>
        </Section>

        <Section title="Cards e glass" note="bento por padrão; glass-2 só em superfícies flutuantes; spotlight segue o ponteiro.">
          <div className="grid gap-4 md:grid-cols-3">
            <Card spotlight>
              <CardHeader icon={Rocket} title="Bento com spotlight" description="Hover revela o brilho que segue o ponteiro." />
            </Card>
            <Card accent="cobalt" badge={<Sticker tone="cobalt" size="sm">Dev</Sticker>}>
              <CardHeader icon={Zap} iconTone="cobalt" title="Acento cobalt" description="Faixa de 3px no topo + slot de sticker." />
            </Card>
            <Card accent="sun" interactive>
              <CardHeader icon={Sparkles} iconTone="sun" title="Interativo" description="Press no clique, lift no hover." />
            </Card>
          </div>
          <div className="relative overflow-hidden rounded-3xl aurora-bg tech-grid tech-grid-fade p-8">
            <div className="grid gap-4 md:grid-cols-2">
              <Card variant="glass" padding="md">
                <CardHeader title="Glass 2 (estrutural)" description="Blur 24px, edge clara, sombra profunda. Sidebars, modais, sheets." />
              </Card>
              <div className="glass-1 rounded-2xl p-6">
                <p className="type-title vibrancy">Glass 1 (chrome leve)</p>
                <p className="type-body-sm text-secondary mt-1">Header capsule, toolbars, chips sobre imagem.</p>
              </div>
            </div>
          </div>
          <HudFrame url="app.crably.com.br/dashboard" title="Painel do cliente" className="max-w-2xl">
            <div className="p-6 text-sm text-muted">Conteúdo da janela (hero, demos, previews).</div>
          </HudFrame>
        </Section>

        <Section title="KPIs e progresso">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Pedidos" value={128} tone="brand" icon={ShoppingBag} delta={{ value: 12.5, label: 'vs. mês anterior' }} sparkline={[4, 6, 5, 9, 8, 12]} />
            <StatCard label="Ativos" value={23} tone="cobalt" icon={Zap} />
            <StatCard label="Clientes" value={87} tone="neutral" icon={Users} delta={{ value: -3.2 }} />
            <StatCard label="Receita" value={48320} format="currency" tone="sun" icon={TrendingUp} sparkline={[10, 12, 9, 15, 18, 22]} />
          </div>
          <div className="bento-card p-6 space-y-8">
            <ProjectStageStrip current="em_desenvolvimento" />
            <ProjectStageStrip current="agendamento" size="sm" labels="current" />
            <ProgressSteps
              steps={[{ label: 'Estrutura' }, { label: 'Design' }, { label: 'Conteúdo' }, { label: 'Deploy' }]}
              current={2}
              tone="cobalt"
            />
          </div>
        </Section>

        <Section title="Tabela, skeleton e vazio">
          <Table>
            <THead>
              <TR>
                <TH>Pedido</TH>
                <TH>Cliente</TH>
                <TH>Etapa</TH>
                <TH className="text-right">Valor</TH>
              </TR>
            </THead>
            <TBody>
              <TR>
                <TD className="font-mono text-xs">#A1F2</TD>
                <TD>Clínica Vida Plena</TD>
                <TD><StatusBadge stage="em_desenvolvimento" size="sm" /></TD>
                <TD className="text-right font-mono">R$ 2.800</TD>
              </TR>
              <TR>
                <TD className="font-mono text-xs">#B7C0</TD>
                <TD>Studio Aura</TD>
                <TD><StatusBadge stage="entregue" size="sm" /></TD>
                <TD className="text-right font-mono">R$ 1.200</TD>
              </TR>
            </TBody>
          </Table>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <Skeleton variant="text" lines={3} />
              <div className="flex items-center gap-3">
                <Skeleton variant="avatar" />
                <Skeleton variant="text" className="w-40" />
              </div>
              <SkeletonTable rows={3} cols={4} />
            </div>
            <EmptyState
              icon={Inbox}
              title="Nenhum pedido ainda"
              description="Quando você contratar um site, ele aparece aqui com o progresso de cada etapa."
              action={<Button variant="sticker" tone="sun">Ver modelos</Button>}
              tone="sun"
            />
          </div>
          <EmptyState icon={AlertTriangle} title="Algo deu errado" description="Tente de novo em instantes." tone="danger" size="sm" />
        </Section>

        <DsPlayground />

        <Section title="Demos interativos" note="Um por tipo de site. Cada demo simula o site de um cliente (acento próprio), roda em MotionIsland e expõe um recorte real do código.">
          <div className="space-y-8">
            {DEMO_KEYS.map((key) => (
              <div key={key} id={`demo-${key}`} className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Sticker tone="ink" size="sm">{key}</Sticker>
                  <span className="type-title text-foreground">{DEMOS[key].title}</span>
                  <span className="type-body-sm text-muted">{DEMOS[key].description}</span>
                </div>
                <DemoFrame demo={key} variant="inline" />
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  )
}
