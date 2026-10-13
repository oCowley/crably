import { ClipboardList, CreditCard, Monitor, Upload, type LucideIcon } from 'lucide-react'

export interface Step {
  title: string
  desc: string
  icon: LucideIcon
  tone: 'ink' | 'sun' | 'cobalt'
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
    tone: 'sun',
  },
  {
    title: 'Envie as informações do projeto',
    desc: 'Depois da contratação, você envia os dados da empresa, textos, referências e materiais necessários para começarmos.',
    icon: Upload,
    tone: 'ink',
  },
  {
    title: 'Acompanhe e receba seu site',
    desc: 'Acompanhe o andamento pelo painel e receba seu site em até 14 dias úteis após o envio das informações.',
    icon: Monitor,
    tone: 'cobalt',
  },
]

export interface Review {
  name: string
  role: string
  site: string
  text: string
  stars: number
  photo: string
}

export const REVIEWS: Review[] = [
  {
    name: 'Rafael Mendes',
    role: 'Fundador, AgênciaPulse',
    site: 'Landing page para agência',
    text: 'Em menos de uma semana o site já estava no ar. Minha equipe ficou perguntando quem tinha feito.',
    stars: 5,
    photo: '/images/reviews/rafael.jpg',
  },
  {
    name: 'Ana Paula Santos',
    role: 'Professora, Ensino Médio',
    site: 'Site institucional para aulas',
    text: 'Precisava de um site para divulgar minhas aulas e fiquei impressionada. Processo simples, entrega no prazo.',
    stars: 4.5,
    photo: '/images/reviews/ana.jpg',
  },
  {
    name: 'Bruno Alves',
    role: 'Co-founder, SaaSly',
    site: 'Landing page de SaaS',
    text: 'O que mais me surpreendeu foi acompanhar tudo pelo painel. Cada etapa aparecendo lá, sem precisar perguntar.',
    stars: 5,
    photo: '/images/reviews/bruno.jpg',
  },
  {
    name: 'Juliana Costa',
    role: 'Diretora, Clínica Espaço Bem',
    site: 'Landing page para clínica',
    text: 'Achei que ter um site seria uma dor de cabeça. Paguei, acompanhei pelo painel e quando vi estava pronto.',
    stars: 5,
    photo: '/images/reviews/juliana.jpg',
  },
  {
    name: 'Thiago Rocha',
    role: 'Marketing, TechFlow',
    site: 'Portfólio para tech',
    text: 'Sem surpresa de preço no final e sem enrolação. Pagou, combinou, entregou. Exatamente o que eu precisava.',
    stars: 5,
    photo: '/images/reviews/thiago.jpg',
  },
  {
    name: 'Mariana Lima',
    role: 'Empreendedora',
    site: 'E-commerce de moda',
    text: 'Fiquei receosa no começo, nunca tinha contratado nada assim. Fui acompanhando tudo e adorei o resultado.',
    stars: 5,
    photo: '/images/reviews/mariana.jpg',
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
  short?: string
  tone: 'sun' | 'cobalt' | 'ink'
}

export const TICKER_ITEMS: TickerItem[] = [
  { label: '15% OFF na 1ª compra', tone: 'sun' },
  { label: 'Entrega em até 14 dias úteis', tone: 'cobalt' },
  { label: 'Preço fixo, sem surpresa', tone: 'ink' },
  { label: 'Acompanhe cada etapa pelo painel', tone: 'cobalt' },
  { label: 'Pagamento seguro via Asaas', tone: 'ink' },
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
