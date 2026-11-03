'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Check, Send, Star } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { Textarea } from '@/components/ui/Textarea'
import { useToast } from '@/components/ui/Toast'
import { Stars } from '@/components/reviews/Stars'
import {
  RATING_LABELS,
  REVIEW_NAME_MAX,
  REVIEW_ROLE_MAX,
  REVIEW_STATUS_LABELS,
  REVIEW_STATUS_TONE,
  REVIEW_TEXT_MAX,
  REVIEW_TEXT_MIN,
  fetchReviewForOrder,
  submitReview,
  type Review,
} from '@/lib/reviews'
import { cn } from '@/lib/cn'
import type { DashboardOrder } from '@/types'

const STATUS_MESSAGE: Record<Review['status'], string> = {
  pendente: 'Recebemos sua avaliação. Ela aparece no site da Crably depois de uma revisão rápida da equipe.',
  aprovada: 'Sua avaliação está publicada no site da Crably. Obrigado por compartilhar!',
  recusada: 'Obrigado pelo retorno. Sua avaliação ficou registrada para a equipe, mas não será publicada no site.',
}

/** Avaliação do projeto entregue: uma por pedido, publicada na landing após aprovação no admin. */
export function ReviewForm({ order }: { order: DashboardOrder }) {
  const { user, profile } = useAuth()
  const { toast } = useToast()
  const [existing, setExisting] = useState<Review | null>(null)
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState('')
  const [name, setName] = useState<string | null>(null)
  const [role, setRole] = useState('')
  const [consent, setConsent] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    fetchReviewForOrder(order.id)
      .then((r) => alive && setExisting(r))
      .catch(() => {
        /* sem leitura: mostra o formulário; o envio duplicado é barrado pelas regras */
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [order.id])

  if (loading) return <Skeleton className="h-48 w-full rounded-2xl" />

  if (existing) {
    return (
      <div className="space-y-3 rounded-2xl border border-border bg-elevated p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-base font-bold text-foreground">Sua avaliação</p>
          <Badge tone={REVIEW_STATUS_TONE[existing.status]} size="sm">
            {REVIEW_STATUS_LABELS[existing.status]}
          </Badge>
        </div>
        <Stars value={existing.rating} />
        <p className="type-body-sm text-secondary">&ldquo;{existing.text}&rdquo;</p>
        <p className="type-small text-muted">{STATUS_MESSAGE[existing.status]}</p>
      </div>
    )
  }

  const authorName = name ?? profile?.name ?? ''
  const trimmed = text.trim()
  const textTooShort = trimmed.length < REVIEW_TEXT_MIN
  const valid = rating >= 1 && !textTooShort && trimmed.length <= REVIEW_TEXT_MAX && authorName.trim().length > 0 && consent
  const shownRating = hover || rating

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!user || !valid) return
    setSaving(true)
    setError(null)
    const input = {
      rating,
      text: trimmed,
      authorName: authorName.trim(),
      authorRole: role.trim(),
      authorPhoto: user.photoURL ?? null,
      productName: order.productName,
    }
    try {
      await submitReview(order.id, user.uid, input)
      setExisting({ ...input, id: order.id, userId: user.uid, status: 'pendente', createdAt: new Date() })
      toast({ tone: 'success', title: 'Avaliação enviada', description: 'Obrigado! Ela aparece no site após a revisão da equipe.' })
    } catch {
      setError('Não foi possível enviar sua avaliação agora. Tente novamente em instantes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-border bg-elevated p-5" noValidate>
      <div>
        <p className="font-display text-base font-bold text-foreground">Como foi sua experiência?</p>
        <p className="type-small mt-1 text-muted">Sua avaliação ajuda outras empresas a escolherem a Crably.</p>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-foreground">Sua nota</legend>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex gap-0.5" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
                <input
                  type="radio"
                  name={`rating-${order.id}`}
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                  className="peer sr-only"
                />
                <span className="sr-only">
                  {n} {n === 1 ? 'estrela' : 'estrelas'}: {RATING_LABELS[n]}
                </span>
                <span className="inline-flex rounded-md p-0.5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand" aria-hidden="true">
                  <Star
                    size={28}
                    strokeWidth={1.75}
                    className={cn('transition-colors', shownRating >= n ? 'fill-brand text-brand' : 'text-faint')}
                  />
                </span>
              </label>
            ))}
          </div>
          <span className="type-small font-medium text-secondary" aria-hidden="true">
            {RATING_LABELS[shownRating]}
          </span>
        </div>
      </fieldset>

      <Field
        label="Conte como foi"
        required
        hint={`${trimmed.length}/${REVIEW_TEXT_MAX} caracteres${textTooShort ? ` (mínimo ${REVIEW_TEXT_MIN})` : ''}`}
      >
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={REVIEW_TEXT_MAX}
          rows={4}
          placeholder="O que mais gostou no processo e no resultado?"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome exibido" required>
          <Input value={authorName} onChange={(e) => setName(e.target.value)} maxLength={REVIEW_NAME_MAX} autoComplete="name" />
        </Field>
        <Field label="Cargo e empresa" hint="Opcional. Ex.: Diretora, Clínica Espaço Bem">
          <Input value={role} onChange={(e) => setRole(e.target.value)} maxLength={REVIEW_ROLE_MAX} autoComplete="organization-title" />
        </Field>
      </div>

      <label className="group flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="peer sr-only" />
        <span
          className={cn(
            'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand',
            consent ? 'border-brand bg-brand' : 'border-border-strong bg-surface group-hover:border-brand/40'
          )}
          aria-hidden="true"
        >
          {consent && <Check size={10} className="text-on-brand" strokeWidth={3} />}
        </span>
        <span className="type-small text-secondary">Autorizo a Crably a publicar esta avaliação no site, com o nome e o cargo informados acima.</span>
      </label>

      {error && (
        <p className="type-small text-danger" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" disabled={!valid} loading={saving} iconLeft={Send}>
        Enviar avaliação
      </Button>
    </form>
  )
}

export default ReviewForm
