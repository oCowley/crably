'use client'

import type { ReactNode } from 'react'
import { AlertTriangle, type LucideIcon } from 'lucide-react'
import { Button } from './Button'
import { IconTile } from './IconTile'
import { Modal } from './Modal'

interface Props {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  /** danger: ação destrutiva (botão vermelho). brand: confirmação comum. */
  tone?: 'danger' | 'brand'
  icon?: LucideIcon
  loading?: boolean
  error?: string | null
}

/** Confirmação curta e centrada. Use só para ações irreversíveis. */
export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Voltar',
  tone = 'danger',
  icon = AlertTriangle,
  loading = false,
  error,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} size="sm" dismissible={!loading}>
      <div className="flex flex-col items-center gap-4 pb-2 text-center">
        <IconTile icon={icon} tone={tone} size="lg" sticker />
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
          {description && <p className="type-body-sm mt-1.5 text-secondary">{description}</p>}
        </div>
        {error && (
          <p className="type-small w-full rounded-xl border border-danger/25 bg-danger/10 px-3 py-2 text-danger" role="alert">
            {error}
          </p>
        )}
        <div className="mt-2 grid w-full grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmModal
