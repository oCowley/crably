/* Conteúdo de exemplo do demo "Curso Método Base" (página de vendas). */

export type PlanKey = 'mensal' | 'anual'

export interface Plan {
  label: string
  price: number
  period: string
  /** Chip de vantagem exibido junto ao preço (só no anual). */
  savings?: string
}

export const PRODUCT = {
  name: 'Método Base',
  headline: 'Organize as finanças do seu negócio em 30 dias, sem planilha complicada.',
  subtext: 'Um método prático para autônomos que querem separar as contas, pagar impostos sem susto e ver dinheiro sobrar.',
  instructor: {
    name: 'Mariana Teixeira',
    role: 'Consultora financeira',
    initials: 'MT',
  },
  guarantee: '7 dias de garantia. Cancele quando quiser.',
} as const

/** Tempo fixo de partida do contador de exemplo: 2h 14m 09s. */
export const OFFER_SECONDS = 2 * 3600 + 14 * 60 + 9

export const BENEFITS = [
  {
    title: 'Separe pessoa física de negócio',
    text: 'Um sistema simples de contas e reservas que funciona mesmo com renda variável.',
  },
  {
    title: 'Impostos sem susto',
    text: 'Saiba quanto guardar todo mês para MEI, DAS e carnê-leão.',
  },
  {
    title: 'Preço que cobre seus custos',
    text: 'Calcule o valor da sua hora e pare de aceitar trabalho que dá prejuízo.',
  },
  {
    title: 'Reserva de emergência em 90 dias',
    text: 'Um plano de aportes realista, ajustado ao seu faturamento.',
  },
] as const

export const PLANS: Record<PlanKey, Plan> = {
  mensal: { label: 'Mensal', price: 49.9, period: '/mês' },
  anual: { label: 'Anual', price: 499, period: '/ano', savings: '2 meses grátis' },
}

export const INCLUDED = [
  '8 módulos em vídeo, com aulas curtas',
  'Planilha de fluxo de caixa pronta para usar',
  'Encontros ao vivo mensais com a Mariana',
  'Comunidade de alunos no WhatsApp',
  'Certificado de conclusão',
] as const

export const FAQ = [
  {
    q: 'Preciso entender de finanças para começar?',
    a: 'Não. O curso começa do zero, com linguagem simples e exemplos do dia a dia de quem trabalha por conta própria.',
  },
  {
    q: 'Por quanto tempo tenho acesso?',
    a: 'No plano anual, por 12 meses, incluindo atualizações. No mensal, enquanto a assinatura estiver ativa.',
  },
  {
    q: 'E se eu não gostar?',
    a: 'Você tem 7 dias para pedir reembolso integral, sem perguntas. Basta enviar um e-mail para o suporte.',
  },
] as const

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatBRL(value: number) {
  return brl.format(value)
}
