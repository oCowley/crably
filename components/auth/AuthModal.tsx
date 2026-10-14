'use client'

import { Modal } from '@/components/ui/Modal'
import AuthForm from './AuthForm'

interface AuthModalProps {
  initialMode?: 'login' | 'register'
  subtitle?: string
  onClose: () => void
  onSuccess: (info: { isStaff: boolean }) => void
}

/** Login/cadastro sem sair da página (catálogo, página do produto). */
export default function AuthModal({ initialMode = 'register', subtitle, onClose, onSuccess }: AuthModalProps) {
  return (
    <Modal open onClose={onClose} size="sm" panelClassName="sm:rounded-3xl">
      <div className="pt-2">
        <AuthForm initialMode={initialMode} subtitle={subtitle} onSuccess={onSuccess} />
      </div>
    </Modal>
  )
}
