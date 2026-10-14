/**
 * Dados fictícios do dashboard do hero ("Vértice CRM").
 *
 * Tudo é determinístico (PRNG com semente, datas em UTC fixas, só aritmética
 * básica e formatação manual) para o HTML do servidor e o do cliente baterem
 * sem hydration mismatch. Nada aqui lê relógio, Intl ou Math.sin.
 */

export type PeriodKey = '7d' | '30d' | '90d' | '12m'
export type MetricKey = 'receita' | 'clientes' | 'conversao' | 'ticket'
export type StageKey = 'leads' | 'qualificados' | 'proposta' | 'negociacao' | 'fechado'

export interface Totals {
  leads: number
  won: number
  revenue: number
}

export interface Series {
  labels: string[]
  tips: string[]
  current: number[]
  previous: number[]
}

export interface Kpi {
  value: number
  previous: number
  delta: number
}

export interface FunnelStage {
  key: StageKey
  label: string
  count: number
  value: number
  /** Conversão a partir do estágio anterior, em %. */
  conv: number | null
}

export interface PeriodData {
  kpis: Record<MetricKey, Kpi>
  series: Record<MetricKey, Series>
  funnel: FunnelStage[]
  totals: Totals
}

export interface Deal {
  id: string
  company: string
  owner: string
  stage: StageKey
  value: number
  daysAgo: number
}

/* ─── Formatação pt-BR manual (determinística) ─────────────────── */

function group(n: number) {
  const s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return n < 0 ? `-${s}` : s
}

function dec(n: number, digits = 1) {
  const [int, frac] = Math.abs(n).toFixed(digits).split('.')
  const s = `${group(Number(int))}${frac ? `,${frac}` : ''}`
  return n < 0 ? `-${s}` : s
}

export const fmt = {
  int: group,
  brl: (n: number) => `R$ ${group(n)}`,
  brlCompact: (n: number) => {
    if (n >= 1_000_000) return `R$ ${dec(n / 1_000_000, 2)} mi`
    if (n >= 10_000) return `R$ ${group(n / 1000)} mil`
    if (n >= 1000) return `R$ ${dec(n / 1000, 1)} mil`
    return `R$ ${group(n)}`
  },
  pct: (n: number, digits = 1) => `${dec(n, digits)}%`,
  delta: (n: number) => `${n >= 0 ? '+' : '−'}${dec(Math.abs(n), 1)}%`,
  /** Rótulo curto de eixo (o título do gráfico carrega a unidade). */
  axis: (n: number) => {
    if (n >= 1_000_000) return `${dec(n / 1_000_000, 1)} mi`
    if (n >= 1000) return `${dec(n / 1000, n >= 10_000 ? 0 : 1)} mil`
    return group(n)
  },
}

/* ─── Metadados ─────────────────────────────────────────────── */

export const PERIODS: { key: PeriodKey; label: string; name: string; days: number }[] = [
  { key: '7d', label: '7D', name: 'últimos 7 dias', days: 7 },
  { key: '30d', label: '30D', name: 'últimos 30 dias', days: 30 },
  { key: '90d', label: '90D', name: 'últimas 13 semanas', days: 91 },
  { key: '12m', label: '12M', name: 'últimos 12 meses', days: 365 },
]

export const METRICS: Record<MetricKey, { label: string; format: (n: number) => string; axis: (n: number) => string; zeroBased: boolean }> = {
  receita: { label: 'Receita', format: fmt.brlCompact, axis: fmt.axis, zeroBased: true },
  clientes: { label: 'Novos clientes', format: fmt.int, axis: fmt.int, zeroBased: true },
  conversao: { label: 'Conversão', format: (n) => fmt.pct(n), axis: (n) => fmt.pct(n, 0), zeroBased: false },
  ticket: { label: 'Ticket médio', format: fmt.brl, axis: fmt.int, zeroBased: false },
}

export const METRIC_KEYS = Object.keys(METRICS) as MetricKey[]

export const STAGES: { key: StageKey; label: string }[] = [
  { key: 'leads', label: 'Leads' },
  { key: 'qualificados', label: 'Qualificados' },
  { key: 'proposta', label: 'Proposta' },
  { key: 'negociacao', label: 'Negociação' },
  { key: 'fechado', label: 'Fechado' },
]

export const STAGE_PROB: Record<StageKey, number> = { leads: 10, qualificados: 25, proposta: 45, negociacao: 70, fechado: 100 }

export function stageIndex(key: StageKey) {
  return STAGES.findIndex((s) => s.key === key)
}

/* ─── Geração diária ────────────────────────────────────────── */

const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MES_LONGO = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const DOW = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']

const DAY_MS = 86_400_000
/** Último dia com dados: 30 set 2026 (mês fechado, então o 12M não termina num mês parcial). */
const END = Date.UTC(2026, 8, 30)
const N = 740

const WEEKDAY = [0.62, 1.0, 1.05, 1.05, 1.03, 0.97, 0.72]
const SEASON = [0.86, 0.9, 1.02, 0.98, 1.0, 0.96, 0.94, 1.0, 1.04, 1.08, 1.12, 1.18]

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Day extends Totals {
  y: number
  m: number
  d: number
  dow: number
}

const DAYS: Day[] = (() => {
  const rand = mulberry32(20261013)
  const out: Day[] = []
  for (let i = 0; i < N; i++) {
    const date = new Date(END - (N - 1 - i) * DAY_MS)
    const t = i / (N - 1)
    const base = 44 * (1 + 0.32 * t) * WEEKDAY[date.getUTCDay()] * SEASON[date.getUTCMonth()]
    const leads = Math.max(0, Math.round(base * (0.9 + 0.2 * rand())))
    const rate = 0.18 + 0.05 * t + 0.025 * (rand() - 0.5)
    const won = Math.max(0, Math.round(leads * rate + (rand() - 0.5) * 1.2))
    const ticket = 2650 * (1 + 0.16 * t) * (0.92 + 0.16 * rand())
    out.push({
      y: date.getUTCFullYear(),
      m: date.getUTCMonth(),
      d: date.getUTCDate(),
      dow: date.getUTCDay(),
      leads,
      won,
      revenue: Math.round(won * ticket),
    })
  }
  return out
})()

/* ─── Agregação por período ─────────────────────────────────── */

interface Bucket extends Totals {
  label: string
  tip: string
}

const ZERO: Totals = { leads: 0, won: 0, revenue: 0 }

function add(a: Totals, b: Totals): Totals {
  return { leads: a.leads + b.leads, won: a.won + b.won, revenue: a.revenue + b.revenue }
}

function sumRange(from: number, to: number) {
  let acc = ZERO
  for (let i = from; i < to; i++) acc = add(acc, DAYS[i])
  return acc
}

function dayBuckets(end: number, count: number): Bucket[] {
  return DAYS.slice(end - count, end).map((day) => ({
    leads: day.leads,
    won: day.won,
    revenue: day.revenue,
    label: `${day.d} ${MES[day.m]}`,
    tip: `${DOW[day.dow]}, ${day.d} ${MES[day.m]}`,
  }))
}

function weekBuckets(end: number, count: number): Bucket[] {
  const out: Bucket[] = []
  for (let w = 0; w < count; w++) {
    const start = end - (count - w) * 7
    const first = DAYS[start]
    out.push({ ...sumRange(start, start + 7), label: `${first.d} ${MES[first.m]}`, tip: `Semana de ${first.d} ${MES[first.m]}` })
  }
  return out
}

const MONTHS = new Map<number, Totals>()
for (const day of DAYS) {
  const key = day.y * 12 + day.m
  MONTHS.set(key, add(MONTHS.get(key) ?? ZERO, day))
}

function monthBuckets(endKey: number, count: number): Bucket[] {
  const out: Bucket[] = []
  for (let k = endKey - count + 1; k <= endKey; k++) {
    const y = Math.floor(k / 12)
    const m = k % 12
    out.push({ ...(MONTHS.get(k) ?? ZERO), label: MES[m], tip: `${MES_LONGO[m]} de ${y}` })
  }
  return out
}

function metricOf(t: Totals, key: MetricKey) {
  switch (key) {
    case 'receita':
      return t.revenue
    case 'clientes':
      return t.won
    case 'conversao':
      return t.leads ? (t.won / t.leads) * 100 : 0
    case 'ticket':
      return t.won ? t.revenue / t.won : 0
  }
}

function build(cur: Bucket[], prev: Bucket[], seed: number): PeriodData {
  const totals = cur.reduce<Totals>(add, ZERO)
  const prevTotals = prev.reduce<Totals>(add, ZERO)

  const kpis = {} as Record<MetricKey, Kpi>
  const series = {} as Record<MetricKey, Series>
  for (const key of METRIC_KEYS) {
    const value = metricOf(totals, key)
    const previous = metricOf(prevTotals, key)
    kpis[key] = { value, previous, delta: previous ? ((value - previous) / previous) * 100 : 0 }
    series[key] = {
      labels: cur.map((b) => b.label),
      tips: cur.map((b) => b.tip),
      current: cur.map((b) => metricOf(b, key)),
      previous: prev.map((b) => metricOf(b, key)),
    }
  }

  const rand = mulberry32(seed)
  const ticket = metricOf(totals, 'ticket')
  const qual = Math.round(totals.leads * (0.66 + 0.06 * rand()))
  const prop = Math.round(qual * (0.6 + 0.06 * rand()))
  const neg = Math.round(prop * (0.74 + 0.06 * rand()))
  const counts = [totals.leads, qual, prop, neg, Math.min(totals.won, neg)]
  const funnel = STAGES.map((s, i) => ({
    key: s.key,
    label: s.label,
    count: counts[i],
    value: s.key === 'fechado' ? totals.revenue : Math.round(counts[i] * ticket),
    conv: i === 0 || !counts[i - 1] ? null : (counts[i] / counts[i - 1]) * 100,
  }))

  return { kpis, series, funnel, totals }
}

const LAST_MONTH = 2026 * 12 + 8

export const DATA: Record<PeriodKey, PeriodData> = {
  '7d': build(dayBuckets(N, 7), dayBuckets(N - 7, 7), 7),
  '30d': build(dayBuckets(N, 30), dayBuckets(N - 30, 30), 30),
  '90d': build(weekBuckets(N, 13), weekBuckets(N - 91, 13), 90),
  '12m': build(monthBuckets(LAST_MONTH, 12), monthBuckets(LAST_MONTH - 12, 12), 365),
}

/* ─── Negócios ──────────────────────────────────────────────── */

export const DEALS: Deal[] = [
  { id: 'd1', company: 'Atlas Logística', owner: 'Ana', stage: 'negociacao', value: 84_000, daysAgo: 1 },
  { id: 'd2', company: 'Nimbus Saúde', owner: 'Bruno', stage: 'proposta', value: 46_500, daysAgo: 2 },
  { id: 'd3', company: 'Prisma Engenharia', owner: 'Carla', stage: 'fechado', value: 118_000, daysAgo: 3 },
  { id: 'd4', company: 'Lumen Educação', owner: 'Diego', stage: 'qualificados', value: 22_800, daysAgo: 4 },
  { id: 'd5', company: 'Orla Hotéis', owner: 'Elisa', stage: 'negociacao', value: 63_200, daysAgo: 6 },
  { id: 'd6', company: 'Brava Foods', owner: 'Ana', stage: 'leads', value: 15_400, daysAgo: 9 },
  { id: 'd7', company: 'Cerne Advocacia', owner: 'Bruno', stage: 'fechado', value: 39_900, daysAgo: 12 },
  { id: 'd8', company: 'Delta Agro', owner: 'Carla', stage: 'proposta', value: 72_300, daysAgo: 16 },
  { id: 'd9', company: 'Kora Tech', owner: 'Diego', stage: 'qualificados', value: 28_600, daysAgo: 21 },
  { id: 'd10', company: 'Moinho Café', owner: 'Elisa', stage: 'fechado', value: 18_700, daysAgo: 27 },
  { id: 'd11', company: 'Vela Seguros', owner: 'Ana', stage: 'negociacao', value: 95_000, daysAgo: 38 },
  { id: 'd12', company: 'Pátio Imóveis', owner: 'Bruno', stage: 'leads', value: 12_900, daysAgo: 47 },
  { id: 'd13', company: 'Sigma Contábil', owner: 'Carla', stage: 'proposta', value: 33_100, daysAgo: 66 },
  { id: 'd14', company: 'Ferro & Cia', owner: 'Diego', stage: 'fechado', value: 57_400, daysAgo: 84 },
  { id: 'd15', company: 'Aurora Têxtil', owner: 'Elisa', stage: 'qualificados', value: 41_200, daysAgo: 140 },
  { id: 'd16', company: 'Rumo Transportes', owner: 'Ana', stage: 'fechado', value: 102_500, daysAgo: 210 },
]

/* ─── Escala do eixo Y ──────────────────────────────────────── */

/** Passo "redondo" (1, 2, 2,5 ou 5 x 10^k) sem Math.log, para ser determinístico. */
function niceStep(raw: number) {
  let mag = 1
  while (mag * 10 <= raw) mag *= 10
  while (mag > raw && mag > 1e-6) mag /= 10
  const norm = raw / mag
  return (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag
}

export function niceScale(values: number[], zeroBased: boolean, count = 4) {
  const hi = Math.max(...values)
  const lo = zeroBased ? 0 : Math.min(...values)
  const step = niceStep((hi - lo) / count || 1)
  const min = zeroBased ? 0 : Math.max(0, Math.floor(lo / step) * step)
  const max = Math.ceil((hi + step * 0.15) / step) * step
  const ticks: number[] = []
  for (let v = min; v <= max + step / 2; v += step) ticks.push(v)
  return { min, max, ticks }
}
