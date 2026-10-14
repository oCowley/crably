import { cn } from '@/lib/cn'
import { Dot } from './Dot'

const SIZE = {
  xs: { box: 'w-6 h-6 text-[10px]', dot: 6 as const },
  sm: { box: 'w-8 h-8 text-xs', dot: 6 as const },
  md: { box: 'w-10 h-10 text-sm', dot: 8 as const },
  lg: { box: 'w-14 h-14 text-base', dot: 10 as const },
  xl: { box: 'w-20 h-20 text-xl', dot: 10 as const },
}

/* Três tintas, nada de arco-íris: laranja, tinta e papel. */
const TONES = ['bg-brand text-on-brand', 'bg-ink text-background', 'bg-surface text-foreground']

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : ''
  return (first + last).toUpperCase()
}

function toneOf(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return TONES[h % TONES.length]
}

interface Props {
  name: string
  src?: string | null
  size?: keyof typeof SIZE
  status?: 'online' | 'busy' | 'offline'
  className?: string
}

/** Avatar redondo com borda de tinta; iniciais em laranja, tinta ou papel (hash do nome). */
export function Avatar({ name, src, size = 'md', status, className }: Props) {
  const s = SIZE[size]
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className={cn('rounded-full border-2 border-ink object-cover', s.box)} referrerPolicy="no-referrer" />
      ) : (
        <span
          className={cn('inline-flex select-none items-center justify-center rounded-full border-2 border-ink font-display font-bold', s.box, toneOf(name))}
          aria-label={name}
          role="img"
        >
          {initialsOf(name)}
        </span>
      )}
      {status && (
        <Dot
          tone={status === 'online' ? 'success' : status === 'busy' ? 'sun' : 'neutral'}
          pulse={status === 'online'}
          size={s.dot}
          className="absolute -bottom-0.5 -right-0.5 ring-2 ring-surface"
          label={status === 'online' ? 'Online' : status === 'busy' ? 'Ocupado' : 'Offline'}
        />
      )}
    </span>
  )
}

export default Avatar
