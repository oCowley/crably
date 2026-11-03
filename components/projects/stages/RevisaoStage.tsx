'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { doc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { AlertCircle, ArrowRight, CheckCircle2, Clock, RefreshCw, SkipForward } from 'lucide-react'
import { db } from '@/lib/firebase'
import { REVISION_PRICE } from '@/lib/constants'
import { formatBRL } from '@/lib/money'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/IconTile'
import { Sticker } from '@/components/ui/Sticker'
import PixPaymentModal from '@/components/dashboard/PixPaymentModal'
import { RevisionPaymentModal, type RevisionPix } from '@/components/projects/RevisionPaymentModal'
import type { DashboardOrder } from '@/types'

export default function RevisaoStage({ order }: { order: DashboardOrder; active: boolean; done: boolean }) {
  const [payOpen, setPayOpen] = useState(false)
  const [pix, setPix] = useState<RevisionPix | null>(null)
  const [paidNow, setPaidNow] = useState(false)
  const [inAnalysis, setInAnalysis] = useState(false)
  const [skipping, setSkipping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()
  const revisaoPaga = searchParams.get('revisao') === 'paga'

  async function handleSkip() {
    setSkipping(true)
    setError(null)
    try {
      await updateDoc(doc(db, 'orders', order.id), { projectStage: 'aguardando_dominio', updatedAt: serverTimestamp() })
    } catch {
      setError('Não foi possível pular a etapa agora. Tente novamente.')
      setSkipping(false)
    }
  }

  if (revisaoPaga || paidNow || order.revisionPaid) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-cobalt/25 bg-cobalt/10 p-4">
        <IconTile icon={CheckCircle2} tone="cobalt" size="sm" />
        <div>
          <p className="text-sm font-semibold text-foreground">Revisão em andamento</p>
          <p className="type-small mt-1 text-secondary">Nossa equipe está aplicando os ajustes. O prazo foi estendido em 5 dias úteis.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-elevated p-4">
        <div className="flex flex-wrap items-center gap-3">
          <IconTile icon={RefreshCw} tone="brand" size="sm" />
          <p className="text-sm font-semibold text-foreground">Revisão opcional</p>
          <Sticker tone="sun" size="md" className="ml-auto font-mono">
            {formatBRL(REVISION_PRICE)}
          </Sticker>
        </div>
        <ul className="mt-3 space-y-1 type-small text-secondary">
          <li className="flex gap-2"><span className="text-brand">+</span>Meet de alinhamento com o desenvolvedor</li>
          <li className="flex gap-2"><span className="text-brand">+</span>Ajustes no layout, textos ou funcionalidades</li>
          <li className="flex gap-2"><span className="text-brand">+</span>5 dias úteis adicionados ao prazo de entrega</li>
        </ul>
      </div>

      {inAnalysis && (
        <div className="flex items-start gap-2 rounded-xl border border-sun/30 bg-sun/10 p-3" role="status">
          <Clock size={14} className="mt-0.5 shrink-0 text-warning" aria-hidden="true" />
          <p className="type-small text-secondary">Pagamento em análise pela operadora. A revisão é liberada assim que for aprovado.</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 p-3" role="alert">
          <AlertCircle size={14} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
          <p className="type-small text-danger">{error}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setPayOpen(true)} disabled={skipping || inAnalysis} iconRight={ArrowRight}>
          Solicitar revisão
        </Button>
        <Button variant="secondary" onClick={handleSkip} loading={skipping} disabled={inAnalysis} iconLeft={SkipForward}>
          Pular etapa
        </Button>
      </div>

      <RevisionPaymentModal
        open={payOpen}
        orderId={order.id}
        onClose={() => setPayOpen(false)}
        onPix={(p) => {
          setPayOpen(false)
          setPix(p)
        }}
        onCardResult={(status) => {
          setPayOpen(false)
          if (status === 'paid') setPaidNow(true)
          else setInAnalysis(true)
        }}
      />

      {pix && (
        <PixPaymentModal
          key={pix.paymentId}
          open
          paymentId={pix.paymentId}
          qrCodeImage={pix.qrCodeImage}
          copiaECola={pix.copiaECola}
          onClose={() => setPix(null)}
          onPaid={() => {
            setPix(null)
            setPaidNow(true)
          }}
        />
      )}
    </div>
  )
}
