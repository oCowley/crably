import 'server-only'
import { after } from 'next/server'
import type { DocumentData } from 'firebase-admin/firestore'
import { getCallbackBaseUrl } from './asaas'
import { sendEmail, teamEmail, type Email } from './email.server'
import { adminDb } from './firebase-admin'
import { formatBRL } from './money'
import { isCancelled } from './order-status'
import { CATEGORY_LABELS, type TicketCategory } from './tickets'

/** Avisos por e-mail para a equipe e para o cliente. Nenhuma função daqui lança. */

/** Documento com `userId` (pedido ou chamado). */
export interface NotifiedOrder {
  id: string
  data: DocumentData
}

interface Customer {
  name: string
  email: string
}

const adminUrl = (path: string) => `${getCallbackBaseUrl()}/admin/${path}`
const projectUrl = (id: string) => `${getCallbackBaseUrl()}/dashboard/projetos/${id}`
const projectsUrl = () => `${getCallbackBaseUrl()}/dashboard/projetos`

const projectName = ({ data }: NotifiedOrder) => String(data.projectName || data.productName || 'Projeto')
const firstName = (customer: Customer) => customer.name.split(' ')[0]
const greeting = (customer: Customer) => (customer.name ? `Olá, ${firstName(customer)}!` : 'Olá!')

async function customerOf(order: NotifiedOrder): Promise<Customer> {
  const snap = await adminDb().collection('users').doc(String(order.data.userId)).get()
  return { name: String(snap.data()?.name ?? ''), email: String(snap.data()?.email ?? '') }
}

function orderDetails(orders: NotifiedOrder[], customer: Customer): [string, string][] {
  return [
    ['Cliente', [customer.name, customer.email].filter(Boolean).join(', ') || 'Sem cadastro'],
    ...orders.map((o): [string, string] => [projectName(o), `${o.data.productName ?? ''}, ${formatBRL(Number(o.data.price) || 0)}`]),
    ['Pedido', orders.map((o) => o.id).join(', ')],
  ]
}

/**
 * Busca o cliente, monta os e-mails e envia em paralelo. Qualquer falha vira log.
 * Dentro de uma requisição o envio fica para depois da resposta (`after`): quem acabou
 * de pagar não espera o e-mail. Fora dela (testes, scripts), envia na hora.
 */
function notify(orders: NotifiedOrder[], build: (customer: Customer) => (Email | false | null)[]): Promise<void> {
  if (!orders.length) return Promise.resolve()
  const task = async () => {
    try {
      const emails = build(await customerOf(orders[0])).filter((e): e is Email => Boolean(e && e.to))
      await Promise.all(emails.map(sendEmail))
    } catch (err) {
      console.error('[notificação] não enviada:', err instanceof Error ? err.message : err)
    }
  }
  try {
    after(task)
    return Promise.resolve()
  } catch {
    return task()
  }
}

export function notifyOrdersPaid(orders: NotifiedOrder[]) {
  const cancelled = orders.some((o) => isCancelled(o.data))
  const total = formatBRL(orders.reduce((sum, o) => sum + (Number(o.data.price) || 0), 0))
  return notify(orders, (customer) => [
    {
      to: teamEmail(),
      subject: cancelled ? `Atenção: pagamento de pedido cancelado (${total})` : `Nova venda: ${orders.map(projectName).join(', ')} (${total})`,
      intro: cancelled
        ? 'Entrou o pagamento de um pedido que estava cancelado. Reative o pedido ou reembolse no painel do Asaas.'
        : 'Pagamento confirmado. O cliente já pode preencher o briefing.',
      details: orderDetails(orders, customer),
      cta: { label: 'Abrir pedidos', url: adminUrl('pedidos') },
      replyTo: customer.email,
    },
    !cancelled && {
      to: customer.email,
      subject: 'Pagamento confirmado na Crably',
      intro: `${greeting(customer)} Recebemos seu pagamento e seu projeto foi criado. O próximo passo é preencher o briefing, para a equipe conhecer o seu negócio.`,
      details: orders.map((o) => [projectName(o), formatBRL(Number(o.data.price) || 0)]),
      cta: { label: 'Preencher o briefing', url: orders.length === 1 ? projectUrl(orders[0].id) : projectsUrl() },
    },
  ])
}

/** Aviso só para a equipe sobre algo que o cliente fez no projeto. */
function notifyTeam(order: NotifiedOrder, subject: string, intro: string, extra: Partial<Email> = {}) {
  return notify([order], (customer) => [
    {
      to: teamEmail(),
      subject: `${subject}: ${projectName(order)}`,
      intro,
      cta: { label: 'Abrir pedidos', url: adminUrl('pedidos') },
      replyTo: customer.email,
      ...extra,
      details: [...(extra.details ?? []), ...orderDetails([order], customer)],
    },
  ])
}

export function notifyBriefingSent(order: NotifiedOrder, notes: string, references: string[]) {
  return notifyTeam(order, 'Briefing recebido', 'O cliente enviou o briefing e agora vai escolher o horário do meet.', {
    quote: notes,
    details: references.map((url, i) => [`Referência ${i + 1}`, url]),
  })
}

export function notifySlotBooked(order: NotifiedOrder, slot: { date: string; hour: string }) {
  const when = `${slot.date.split('-').reverse().join('/')} às ${slot.hour}`
  return notifyTeam(order, `Meet reservado para ${when}`, 'O cliente escolheu um horário. Confirme e envie o link do meet em Agendamentos.', {
    details: [['Horário', when]],
    cta: { label: 'Abrir agendamentos', url: adminUrl('agendamentos') },
  })
}

export function notifyDomainSent(order: NotifiedOrder, domain: string) {
  return notifyTeam(order, 'Domínio informado', 'O cliente informou o domínio e disse que já criou os registros DNS. Conecte o site e marque como entregue.', {
    details: [['Domínio', domain]],
  })
}

export function notifyTicketOpened(ticket: NotifiedOrder) {
  const { subject, description, category, orderId } = ticket.data
  return notify([ticket], (customer) => [
    {
      to: teamEmail(),
      subject: `Chamado: ${String(subject || 'sem assunto')}`,
      intro: 'O cliente abriu um chamado. Responda este e-mail para falar direto com ele.',
      details: [
        ['Cliente', [customer.name, customer.email].filter(Boolean).join(', ')],
        ['Categoria', CATEGORY_LABELS[category as TicketCategory] ?? 'Outro'],
        ...(orderId ? ([['Pedido', String(orderId)]] as [string, string][]) : []),
      ],
      quote: String(description || ''),
      cta: { label: 'Abrir chamados', url: adminUrl('tickets') },
      replyTo: customer.email,
    },
  ])
}

export async function notifyCardDeclineWave(count: number) {
  await sendEmail({
    to: teamEmail(),
    subject: `Alerta: ${count} cartões recusados na última hora`,
    intro: `O site registrou ${count} cobranças de cartão recusadas em menos de uma hora, o que costuma ser teste de cartões roubados. Por até uma hora, pagamentos com cartão passam pela página do Asaas em vez da nossa. PIX continua normal. Confira as tentativas no painel do Asaas.`,
  })
}

export type PaymentProblem = 'refunded' | 'partial_refund' | 'disputed' | 'dispute_won' | 'failed' | 'unlinked'

const PROBLEM: Record<PaymentProblem, { subject: string; intro: string }> = {
  refunded: { subject: 'Pagamento reembolsado', intro: 'O pagamento foi reembolsado no Asaas. O pedido saiu dos projetos ativos: pare o trabalho se ele ainda estiver em andamento.' },
  partial_refund: { subject: 'Reembolso parcial', intro: 'Parte do pagamento foi reembolsada no Asaas. O projeto continua ativo.' },
  disputed: { subject: 'Contestação de pagamento aberta', intro: 'O cliente contestou a compra no cartão. O projeto foi suspenso. Responda à contestação no painel do Asaas dentro do prazo, com as provas da entrega.' },
  dispute_won: { subject: 'Contestação encerrada, pagamento mantido', intro: 'A contestação terminou a seu favor e o projeto voltou aos ativos.' },
  failed: { subject: 'Pagamento recusado na análise', intro: 'A operadora recusou o cartão depois da análise. O pedido continua sem pagamento.' },
  unlinked: { subject: 'Estorno ou contestação para conferir', intro: 'O Asaas avisou um estorno ou contestação de uma cobrança que cita este pedido, mas não é a cobrança que o liberou. O pedido não foi alterado. Confira no painel do Asaas.' },
}

export function notifyPaymentProblem(problem: PaymentProblem, orders: NotifiedOrder[], scope: 'pedido' | 'revisão' = 'pedido') {
  const { subject, intro } = PROBLEM[problem]
  const names = orders.map(projectName).join(', ')
  return notify(orders, (customer) => [
    {
      to: teamEmail(),
      subject: `${subject}: ${names}`,
      intro: scope === 'revisão' ? `Cobrança da revisão do projeto ${names}: ${subject.toLowerCase()}. O projeto em si não foi alterado.` : intro,
      details: orderDetails(orders, customer),
      cta: { label: 'Abrir pedidos', url: adminUrl('pedidos') },
      replyTo: customer.email,
    },
    problem === 'failed' && {
      to: customer.email,
      subject: 'Seu pagamento não foi aprovado',
      intro: `${greeting(customer)} A operadora do cartão não aprovou o pagamento de ${names}, e nada foi cobrado. Você pode tentar de novo com outro cartão ou pagar por PIX.`,
      cta: { label: 'Tentar de novo', url: scope === 'revisão' ? projectUrl(orders[0].id) : `${getCallbackBaseUrl()}/dashboard/contratar` },
    },
  ])
}

export function notifyRevisionPaid(orders: NotifiedOrder[]) {
  return notify(orders, (customer) => [
    {
      to: teamEmail(),
      subject: `Revisão paga: ${orders.map(projectName).join(', ')}`,
      intro: 'O cliente pagou a revisão. Combine o meet de alinhamento e aplique os ajustes em até 5 dias úteis.',
      details: orderDetails(orders, customer),
      cta: { label: 'Abrir pedidos', url: adminUrl('pedidos') },
      replyTo: customer.email,
    },
    {
      to: customer.email,
      subject: 'Pagamento da revisão confirmado',
      intro: `${greeting(customer)} Recebemos o pagamento da revisão. Nossa equipe vai falar com você para alinhar os ajustes.`,
      cta: { label: 'Ver o projeto', url: projectUrl(orders[0].id) },
    },
  ])
}
