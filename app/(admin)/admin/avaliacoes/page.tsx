'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Clock, EyeOff, Star } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { Stars } from '@/components/reviews/Stars'
import { formatDate } from '@/lib/dates'
import {
  REVIEW_STATUS_LABELS,
  REVIEW_STATUS_TONE,
  fetchAllReviews,
  formatRating,
  setReviewStatus,
  type Review,
  type ReviewStatus,
} from '@/lib/reviews'

type Filter = ReviewStatus | 'todas'

export default function AdminAvaliacoesPage() {
  const { toast } = useToast()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('pendente')
  const [savingId, setSavingId] = useState<string | null>(null)

  useEffect(() => {
    fetchAllReviews()
      .then(setReviews)
      .catch(() => setError('Não foi possível carregar as avaliações. Confira as regras da coleção reviews no Firestore.'))
      .finally(() => setLoading(false))
  }, [])

  async function moderate(review: Review, status: ReviewStatus) {
    setSavingId(review.id)
    try {
      await setReviewStatus(review.id, status)
      setReviews((prev) => prev.map((r) => (r.id === review.id ? { ...r, status } : r)))
      toast({
        tone: 'success',
        title: status === 'aprovada' ? 'Avaliação publicada' : 'Avaliação removida do site',
        description: status === 'aprovada' ? 'Ela já aparece na seção de avaliações da landing.' : undefined,
      })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível atualizar a avaliação' })
    } finally {
      setSavingId(null)
    }
  }

  const count = (s: ReviewStatus) => reviews.filter((r) => r.status === s).length
  const pendentes = count('pendente')
  const publicadas = reviews.filter((r) => r.status === 'aprovada')
  const media = publicadas.length ? publicadas.reduce((sum, r) => sum + r.rating, 0) / publicadas.length : 0
  const filtered = filter === 'todas' ? reviews : reviews.filter((r) => r.status === filter)

  return (
    <div className="space-y-8">
      <PageHeader title="Avaliações" description="Avaliações enviadas pelos clientes após a entrega. Só as publicadas aparecem na landing." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Aguardando revisão" value={pendentes} tone="sun" icon={Clock} loading={loading} />
        <StatCard label="Publicadas" value={publicadas.length} tone="success" icon={CheckCircle2} loading={loading} />
        <StatCard label="Nota média publicada" value={publicadas.length ? formatRating(media) : '—'} tone="brand" icon={Star} loading={loading} />
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-border px-5 pt-3">
          <Tabs<Filter>
            value={filter}
            onChange={setFilter}
            variant="underline"
            size="sm"
            items={[
              { value: 'pendente', label: 'Em análise', count: pendentes },
              { value: 'aprovada', label: 'Publicadas', count: publicadas.length },
              { value: 'recusada', label: 'Recusadas', count: count('recusada') },
              { value: 'todas', label: 'Todas', count: reviews.length },
            ]}
          />
        </div>

        {loading ? (
          <div className="divide-y divide-border" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex gap-4 px-5 py-5">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton variant="text" className="w-1/3" />
                  <Skeleton variant="text" lines={2} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Star} size="sm" tone="danger" className="m-5" title="Erro ao carregar" description={error} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Star}
            size="sm"
            className="m-5"
            title={filter === 'pendente' ? 'Nenhuma avaliação aguardando revisão' : 'Nenhuma avaliação aqui'}
            description="Os clientes avaliam pelo painel quando o projeto é entregue."
          />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((r) => (
              <li key={r.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-start">
                <Avatar name={r.authorName || '?'} src={r.authorPhoto} size="md" />

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-sm font-bold text-foreground">{r.authorName}</p>
                    {r.authorRole && <p className="type-small text-muted">{r.authorRole}</p>}
                    <Badge tone={REVIEW_STATUS_TONE[r.status]} size="sm">
                      {REVIEW_STATUS_LABELS[r.status]}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Stars value={r.rating} />
                    <Badge tone="neutral" size="sm" mono>
                      {r.productName || 'Projeto'}
                    </Badge>
                    <span className="type-small text-muted">{formatDate(r.createdAt)}</span>
                  </div>
                  <p className="type-body-sm text-secondary">&ldquo;{r.text}&rdquo;</p>
                </div>

                <div className="flex shrink-0 gap-2">
                  {r.status !== 'aprovada' && (
                    <Button size="sm" iconLeft={CheckCircle2} loading={savingId === r.id} disabled={savingId !== null} onClick={() => moderate(r, 'aprovada')}>
                      Publicar
                    </Button>
                  )}
                  {r.status !== 'recusada' && (
                    <Button size="sm" variant="secondary" iconLeft={EyeOff} disabled={savingId !== null} onClick={() => moderate(r, 'recusada')}>
                      {r.status === 'aprovada' ? 'Despublicar' : 'Recusar'}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
