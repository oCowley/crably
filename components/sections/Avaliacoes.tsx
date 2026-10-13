import Image from 'next/image'
import { Star } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Sticker } from '@/components/ui/Sticker'
import { REVIEWS } from '@/content/landing'

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="flex gap-1" aria-label={`${value} de 5 estrelas`} role="img">
      {Array.from({ length: 5 }).map((_, s) => {
        const filled = s < Math.floor(value)
        const half = !filled && s < value
        return (
          <span key={s} className="relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
            <Star size={size} className="text-faint fill-faint opacity-40" />
            {(filled || half) && (
              <span className="absolute inset-0 overflow-hidden" style={half ? { width: '50%' } : undefined}>
                <Star size={size} className="text-brand fill-brand" />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}

/** Masonry de depoimentos (≤ 3 linhas cada) com a nota em sticker. */
export function Avaliacoes() {
  return (
    <section id="avaliacoes" className="px-4 py-16 sm:px-6 sm:py-24 lg:py-32">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal variant="blur-up" className="mb-14 text-center">
          <h2 className="type-h2 text-foreground">O que nossos clientes dizem</h2>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Sticker tone="ink" size="md" className="gap-2.5">
              <Stars value={4.9} size={12} />
              4,9 / 5
            </Sticker>
            <span className="text-sm text-muted">30+ projetos entregues</span>
          </div>
        </ScrollReveal>

        <ScrollReveal stagger className="columns-1 gap-5 md:columns-2 lg:columns-3">
          {REVIEWS.map((review) => (
            <Card key={review.name} spotlight padding="none" as="article" className="mb-5 flex break-inside-avoid flex-col gap-3 p-6">
              <Stars value={review.stars} />
              <p className="type-body-sm text-secondary">&ldquo;{review.text}&rdquo;</p>
              <Badge tone="neutral" size="sm" mono className="w-fit">
                {review.site}
              </Badge>
              <div className="flex items-center gap-3 border-t border-border-subtle pt-3">
                <Image src={review.photo} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{review.name}</p>
                  <p className="text-xs text-muted">{review.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </ScrollReveal>
      </div>
    </section>
  )
}

export default Avaliacoes
