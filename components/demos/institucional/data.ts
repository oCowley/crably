import { Building2, HardHat, Ruler, ShieldCheck, Timer, Users, type LucideIcon } from 'lucide-react'

export type SectionId = 'sobre' | 'servicos' | 'obras' | 'contato'

export const SECTIONS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: 'sobre', label: 'Sobre', icon: Building2 },
  { id: 'servicos', label: 'Serviços', icon: HardHat },
  { id: 'obras', label: 'Obras', icon: Ruler },
  { id: 'contato', label: 'Contato', icon: Users },
]

export const STATS = [
  { value: '120+', label: 'obras entregues' },
  { value: '18', label: 'anos de mercado' },
  { value: 'Curitiba', label: 'e região' },
]

export const VALUES = [
  { icon: ShieldCheck, title: 'Segurança em primeiro lugar', desc: 'Equipes certificadas e canteiro auditado todo mês.' },
  { icon: Timer, title: 'Prazo combinado é prazo cumprido', desc: 'Cronograma físico-financeiro compartilhado com o cliente.' },
  { icon: Users, title: 'Um engenheiro por obra', desc: 'Você fala sempre com a mesma pessoa, do projeto à entrega.' },
]

export const SERVICES = [
  { icon: Building2, title: 'Construção comercial', desc: 'Lojas, galpões e sedes corporativas.' },
  { icon: HardHat, title: 'Reformas', desc: 'Retrofit de fachadas e adequação de layout.' },
  { icon: Ruler, title: 'Gerenciamento', desc: 'Fiscalização e compras para obras de terceiros.' },
]

export const WORKS = [
  { name: 'Sede Vértice Logística', city: 'São José dos Pinhais', year: '2025', stop: 35, angle: 135 },
  { name: 'Clínica Horizonte', city: 'Curitiba', year: '2024', stop: 60, angle: 200 },
  { name: 'Galpão Ferraz Alimentos', city: 'Araucária', year: '2024', stop: 45, angle: 90 },
  { name: 'Retrofit Edifício Paraná', city: 'Curitiba', year: '2023', stop: 70, angle: 160 },
]

export const art = (stop: number, angle: number) =>
  `linear-gradient(${angle}deg, color-mix(in oklab, var(--demo-accent) ${stop}%, var(--surface)) 0%, var(--demo-accent) 100%)`
