import Link from 'next/link'
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Badge } from './Badge'
import { IconTile, type IconTileTone } from './IconTile'
import { Skeleton } from './Skeleton'
import { Sticker, type StickerTone } from './Sticker'

type Tone = 'brand' | 'ink' | 'cobalt' | 'sun' | 'success' | 'neutral'

const STICKER_TONE: Record<Tone, StickerTone> = {
  brand: 'brand',
  cobalt: 'cobalt',
  sun: 'sun',
  success: 'success',
  neutral: 'surface',
  ink: 'ink',
}

const ICON_TONE: Record<Tone, IconTileTone> = {
  brand: 'brand',
  cobalt: 'cobalt',
  sun: 'sun',
  success: 'success',
  neutral: 'ink',
  ink: 'ink',
}

const TEXT_TONE: Record<Tone, string> = {
  brand: 'text-brand',
  cobalt: 'text-cobalt',
  sun: 'text-sun-text',
  success: 'text-success',
  neutral: 'text-muted',
  ink: 'text-foreground',
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('pt-BR')

function formatValue(value: string | number, format: Props['format']) {
  if (typeof value === 'string') return value
  if (format === 'currency') return brl.format(value)
  if (format === 'percent') return `${num.format(value)}%`
  return num.format(value)
}

function Sparkline({ data, className }: { data: number[]; className?: string }) {
  if (data.length < 2) return null
  const w = 64
  const h = 20
  const min = Math.min(...data)
  const max = Math.max(...data)
  const span = max - min || 1
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / span) * (h - 2) - 1}`)
    .join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className={className} aria-hidden="true">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

interface Props {
  label: string
  value: string | number
  format?: 'number' | 'currency' | 'percent'
  delta?: { value: number; label?: string }
  tone?: Tone
  icon?: LucideIcon
  sparkline?: number[]
  href?: string
  loading?: boolean
  className?: string
}

/** KPI com o número em sticker. Uma cor de acento por card. */
export function StatCard({ label, value, format = 'number', delta, tone = 'neutral', icon, sparkline, href, loading, className }: Props) {
  if (loading) {
    return (
      <div className={cn('bento-card p-5', className)}>
        <Skeleton variant="text" className="w-24" />
        <Skeleton className="mt-4 h-12 w-32 rounded-sticker" />
      </div>
    )
  }

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="type-label text-muted">{label}</p>
        {icon && <IconTile icon={icon} tone={ICON_TONE[tone]} size="sm" />}
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <Sticker tone={STICKER_TONE[tone]} className="h-auto max-w-full px-3 py-2 font-display text-2xl tabular-nums tracking-h1 @[17rem]:text-3xl">
          {formatValue(value, format)}
        </Sticker>
        {sparkline && <Sparkline data={sparkline} className={cn('hidden shrink-0 @[17rem]:block', TEXT_TONE[tone])} />}
      </div>
      {delta && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
          <Badge
            tone={delta.value >= 0 ? 'success' : 'danger'}
            size="sm"
            icon={delta.value >= 0 ? ArrowUpRight : ArrowDownRight}
          >
            {delta.value >= 0 ? '+' : ''}
            {num.format(delta.value)}%
          </Badge>
          {delta.label && <span className="type-small hidden whitespace-nowrap text-muted sm:inline">{delta.label}</span>}
        </div>
      )}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={cn('bento-card press block p-5 @container', className)}>
        {body}
      </Link>
    )
  }
  return <div className={cn('bento-card p-5 @container', className)}>{body}</div>
}

export default StatCard
