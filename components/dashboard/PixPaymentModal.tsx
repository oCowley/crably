'use client'

import { useEffect, useRef, useState } from 'react'
import * as m from 'motion/react-m'
import { useReducedMotion } from 'motion/react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dot } from '@/components/ui/Dot'
import { IconTile } from '@/components/ui/IconTile'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

interface Props {
  open: boolean
  paymentId: string
  /** PNG em base64 (sem o prefixo data:). */
  qrCodeImage: string
  copiaECola: string
  onClose: () => void
  onPaid: () => void
}

const POLL_INTERVAL_MS = 4000

/** PIX transparente: QR Code no nosso site, confirmação por polling no Asaas. */
export default function PixPaymentModal({ open, paymentId, qrCodeImage, copiaECola, onClose, onPaid }: Props) {
  const [copied, setCopied] = useState(false)
  const [paid, setPaid] = useState(false)
  const reduce = useReducedMotion()
  const { toast } = useToast()
  const onPaidRef = useRef(onPaid)

  useEffect(() => {
    onPaidRef.current = onPaid
  }, [onPaid])

  // Verifica o pagamento no Asaas até confirmar (só enquanto o modal está aberto)
  useEffect(() => {
    if (!open) return
    let active = true

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/checkout/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: paymentId }),
        })
        const data = (await res.json()) as { status?: string }
        if (active && data.status === 'confirmed') {
          setPaid(true)
          clearInterval(interval)
          setTimeout(() => onPaidRef.current(), 1200)
        }
      } catch {
        // rede instável: tenta de novo no próximo ciclo
      }
    }, POLL_INTERVAL_MS)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [open, paymentId])

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(copiaECola)
      setCopied(true)
      toast({ tone: 'success', title: 'Código copiado', description: 'Cole no app do seu banco para pagar.' })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard bloqueado: o usuário pode selecionar o texto manualmente
    }
  }

  return (
    <Modal open={open} onClose={onClose} size="sm" dismissible={!paid} title="Pagar com PIX" description={paid ? undefined : 'Confirmação automática em segundos'}>
      {paid ? (
        <div className="flex flex-col items-center py-8 text-center" role="status">
          <m.div initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }}>
            <IconTile icon={Check} tone="success" size="xl" sticker />
          </m.div>
          <p className="mt-5 font-display text-lg font-bold text-foreground">Pagamento confirmado</p>
          <p className="type-body-sm mt-1 text-secondary">Redirecionando para seus projetos…</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="mx-auto w-fit rounded-2xl bg-paper-fixed p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/png;base64,${qrCodeImage}`} alt="QR Code PIX" width={208} height={208} className="h-52 w-52" />
          </div>

          <p className="type-small text-center text-secondary">Abra o app do seu banco, escaneie o QR Code ou use o copia e cola.</p>

          <div className="flex gap-2">
            <Input readOnly value={copiaECola} onFocus={(e) => e.currentTarget.select()} size="sm" mono aria-label="Código PIX copia e cola" wrapperClassName="min-w-0 flex-1" />
            <Button size="sm" variant={copied ? 'secondary' : 'primary'} iconLeft={copied ? Check : Copy} onClick={copyCode} className="shrink-0">
              {copied ? 'Copiado' : 'Copiar'}
            </Button>
          </div>

          <div className="flex items-center justify-center gap-2 pb-1">
            <Dot tone="brand" pulse size={8} />
            <p className="type-small text-muted">Aguardando pagamento, confirmação automática.</p>
          </div>
        </div>
      )}
    </Modal>
  )
}
