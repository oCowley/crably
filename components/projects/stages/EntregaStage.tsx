'use client'

import { useEffect, useState } from 'react'
import * as m from 'motion/react-m'
import { useReducedMotion } from 'motion/react'
import { CheckCircle2, ExternalLink, Star } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/IconTile'
import type { DashboardOrder } from '@/types'

export default function EntregaStage({ order }: { order: DashboardOrder; active: boolean; done: boolean }) {
  const reduce = useReducedMotion()
  const storageKey = `crably_celebrated_${order.id}`

  /* Spring one-shot só na primeira visita após a entrega (sem confete).
     A leitura é pura (lazy init); a marcação acontece no efeito. */
  const [celebrate] = useState(() => {
    if (order.projectStage !== 'entregue') return false
    try {
      return !sessionStorage.getItem(storageKey)
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!celebrate) return
    try {
      sessionStorage.setItem(storageKey, '1')
    } catch {
      /* storage indisponível */
    }
  }, [celebrate, storageKey])

  if (order.projectStage !== 'entregue') {
    return <p className="type-body-sm text-muted">Seu site será entregue após a conexão do domínio.</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-4 rounded-2xl border border-success/25 bg-success/10 p-5">
        <m.div
          initial={celebrate && !reduce ? { scale: 0.6, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
        >
          <IconTile icon={CheckCircle2} tone="success" size="lg" sticker />
        </m.div>
        <div>
          <p className="font-display text-lg font-bold text-foreground">Projeto entregue</p>
          <p className="type-body-sm mt-1 text-secondary">Seu site está no ar. Obrigado por confiar na Crably para o seu projeto.</p>
        </div>
      </div>

      {order.deliveryUrl && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-elevated p-4">
          <div className="min-w-0 flex-[1_1_14rem]">
            <p className="type-label text-muted">Seu site</p>
            <p className="mt-0.5 truncate font-mono text-sm text-foreground">{order.deliveryUrl}</p>
          </div>
          <Button href={order.deliveryUrl} external iconRight={ExternalLink}>
            Abrir meu site
          </Button>
        </div>
      )}

      <p className="flex items-center gap-2 type-small text-muted">
        <Star size={12} aria-hidden="true" />
        Gostou do resultado? Compartilhe com alguém que também precisa de um site.
      </p>
    </div>
  )
}
