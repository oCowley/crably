import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Nota em estrelas (aceita meia estrela para médias). Só leitura. */
export function Stars({ value, size = 14, className = 'text-brand fill-brand' }: { value: number; size?: number; className?: string }) {
  const label = `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} de 5 estrelas`
  return (
    <span className="flex gap-1" aria-label={label} role="img">
      {Array.from({ length: 5 }).map((_, s) => {
        const filled = s < Math.floor(value)
        const half = !filled && s < value
        return (
          <span key={s} className="relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
            <Star size={size} className="text-faint fill-faint opacity-40" />
            {(filled || half) && (
              <span className="absolute inset-0 overflow-hidden" style={half ? { width: '50%' } : undefined}>
                <Star size={size} className={cn(className)} />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

export default Stars
