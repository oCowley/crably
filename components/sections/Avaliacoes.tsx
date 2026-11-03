'use client'

import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Sticker } from '@/components/ui/Sticker'
import { Stars } from '@/components/reviews/Stars'
import { fetchApprovedReviews, formatRating, type Review } from '@/lib/reviews'

/** Quantas aparecem antes do "Ver mais". */
const VISIBLE = 6

/**
 * Depoimentos reais: avaliações enviadas pelos clientes no painel e aprovadas no
 * admin (/admin/avaliacoes). Sem nenhuma aprovada, a seção não é renderizada.
 */
export function Avaliacoes() {
  const [reviews, setReviews] = useState<Review[] | null>(null)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    let alive = true
    fetchApprovedReviews()
      .then((list) => alive && setReviews(list))
      .catch(() => alive && setReviews([]))
    return () => {
      alive = false
    }
  }, [])

  if (!reviews || reviews.length === 0) return null

  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  const shown = showAll ? reviews : reviews.slice(0, VISIBLE)
  const hidden = reviews.length - shown.length

  return (
    <section id="avaliacoes" className="px-4 py-20 sm:px-6 sm:py-28 lg:py-36">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="type-h2 text-foreground">O que nossos clientes dizem</h2>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Sticker tone="brand" size="md" tilt={-1} className="gap-2.5">
                <Stars value={Math.round(average * 2) / 2} size={12} className="text-ink-fixed fill-ink-fixed" />
                {formatRating(average)} / 5
              </Sticker>
              <span className="font-mono text-xs font-semibold uppercase tracking-label text-muted">
                {reviews.length} {reviews.length === 1 ? 'avaliação' : 'avaliações'} de clientes
              </span>
            </div>
          </div>
          <span className="tech-index shrink-0">05 / avaliações</span>
        </ScrollReveal>

        <ScrollReveal stagger className="columns-1 gap-5 md:columns-2 lg:columns-3">
          {shown.map((review) => (
            <Card key={review.id} padding="none" as="article" className="mb-5 flex break-inside-avoid flex-col gap-3 p-6">
              <Stars value={review.rating} />
              <p className="type-body-sm text-secondary">&ldquo;{review.text}&rdquo;</p>
              {review.productName && (
                <Badge tone="neutral" size="sm" mono className="w-fit">
                  {review.productName}
                </Badge>
              )}
              <div className="flex items-center gap-3 border-t-2 border-ink pt-4">
                <Avatar name={review.authorName} src={review.authorPhoto} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{review.authorName}</p>
                  {review.authorRole && <p className="type-small truncate text-muted">{review.authorRole}</p>}
                </div>
              </div>
            </Card>
          ))}
        </ScrollReveal>

        {hidden > 0 && (
          <div className="mt-4 flex justify-center">
            <Button variant="secondary" iconRight={ChevronDown} onClick={() => setShowAll(true)}>
              Ver mais avaliações ({hidden})
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}

export default Avaliacoes
