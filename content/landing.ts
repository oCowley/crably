import { ClipboardList, CreditCard, Monitor, Upload, type LucideIcon } from 'lucide-react'

export interface Step {
  title: string
  desc: string
  icon: LucideIcon
  tone: 'ink' | 'brand' | 'surface'
}

export const STEPS: Step[] = [
  {
    title: 'Escolha o modelo ideal',
    desc: 'Veja os modelos disponíveis e escolha o tipo de site que faz mais sentido para sua empresa. Em dúvida? Chame a gente no WhatsApp.',
    icon: ClipboardList,
    tone: 'ink',
  },
  {
    title: 'Finalize a contratação',
    desc: 'Veja o valor antes de contratar, aplique o desconto da primeira compra e finalize tudo com pagamento seguro.',
    icon: CreditCard,
    tone: 'brand',
  },
  {
    title: 'Envie as informações do projeto',
    desc: 'Depois da contratação, você envia os dados da empresa, textos, referências e materiais necessários para começarmos.',
    icon: Upload,
    tone: 'surface',
  },
  {
    title: 'Acompanhe e receba seu site',
    desc: 'Acompanhe o andamento pelo painel e receba seu site em até 14 dias úteis após o envio das informações.',
    icon: Monitor,
    tone: 'ink',
  },
]

export interface ComparisonRow {
  label: string
  crably: string
  freelancer: string
  agencia: string
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  { label: 'Preço', crably: 'Definido antes de contratar', freelancer: 'Pode variar conforme o projeto', agencia: 'Orçamento sob demanda' },
  { label: 'Prazo', crably: 'Até 14 dias úteis após o envio das informações', freelancer: 'Depende da agenda', agencia: 'Geralmente mais longo' },
  { label: 'Processo', crably: 'Escolha o modelo, envie as infos e acompanhe', freelancer: 'Combinado caso a caso', agencia: 'Mais reuniões e etapas' },
  { label: 'Design', crably: 'Profissional e pensado para empresas B2B', freelancer: 'Varia conforme o profissional', agencia: 'Alta qualidade, com custo maior' },
  { label: 'Revisões', crably: 'Ajustes dentro do modelo contratado', freelancer: 'Depende do combinado', agencia: 'Limitadas ou cobradas à parte' },
  { label: 'Suporte', crably: 'Dúvidas pelo WhatsApp durante o projeto', freelancer: 'Depende da disponibilidade', agencia: 'Atendimento por canais definidos' },
  { label: 'Transparência', crably: 'Preço, prazo e etapas claras', freelancer: 'Pode ser mais informal', agencia: 'Processo robusto, porém mais lento' },
]

export interface TickerItem {
  label: string
}

export const TICKER_ITEMS: TickerItem[] = [
  { label: '15% OFF na 1ª compra' },
  { label: 'Entrega em até 14 dias úteis' },
  { label: 'Preço fixo, sem surpresa' },
  { label: 'Acompanhe cada etapa pelo painel' },
  { label: 'Pagamento seguro via Asaas' },
  { label: 'Suporte pelo WhatsApp' },
]

export interface FaqItem {
  q: string
  a: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Não sei qual modelo escolher. O que faço?',
    a: 'Chame a gente no WhatsApp. Com algumas perguntas rápidas, indicamos o modelo mais adequado para sua empresa.',
  },
  {
    q: 'O que está incluso no valor?',
    a: 'O valor inclui a criação do site dentro do modelo escolhido, personalização de textos, cores, imagens, logo e ajustes dentro do escopo contratado.',
  },
  {
    q: 'Como funciona o pagamento?',
    a: 'Você escolhe o modelo de site, visualiza o valor antes de contratar e finaliza o pagamento de forma segura por PIX ou cartão. Na primeira compra, o desconto de 15% é aplicado automaticamente.',
  },
  {
    q: 'O que preciso enviar para começar?',
    a: 'Após a contratação, você envia as informações da empresa, logo, textos, imagens, referências e dados de contato. Com isso, iniciamos a produção do site.',
  },
  {
    q: 'Quando começa a contar o prazo de entrega?',
    a: 'O prazo começa após a confirmação do pagamento e o envio das informações necessárias para iniciar o projeto.',
  },
  {
    q: 'Quanto tempo leva para meu site ficar pronto?',
    a: 'O prazo padrão é de até 14 dias úteis após o envio de todas as informações. Com o pacote Express, a entrega pode ser feita em até 7 dias úteis.',
  },
  {
    q: 'Posso personalizar o modelo?',
    a: 'Sim. Personalizações dentro do escopo contratado estão incluídas, como cores, textos, imagens, logo e ajustes de conteúdo. Mudanças estruturais ou funcionalidades extras podem ser adicionadas como opcionais.',
  },
  {
    q: 'Posso pedir ajustes antes da entrega final?',
    a: 'Sim. Você pode solicitar ajustes dentro do escopo contratado para deixar o site alinhado com as informações enviadas e com o modelo escolhido.',
  },
  {
    q: 'Vocês oferecem suporte após a entrega?',
    a: 'Sim. Após a entrega, oferecemos suporte para dúvidas sobre o site e pequenos ajustes relacionados ao projeto entregue. Manutenções recorrentes, novas páginas ou alterações maiores podem ser contratadas à parte.',
  },
  {
    q: 'O site funciona no celular?',
    a: 'Sim. Todos os sites são responsivos e adaptados para desktop, tablet e celular.',
  },
  {
    q: 'Qual a diferença para um site feito do zero?',
    a: 'Nossos modelos têm estrutura pronta, escopo claro e preço fixo. Isso permite entregar mais rápido, com menos burocracia e sem orçamento surpresa. Um site feito do zero costuma ter prazo maior, mais etapas e investimento mais alto.',
  },
]
