'use client'

import { useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

export default function AdminError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <EmptyState
      icon={AlertTriangle}
      tone="danger"
      title="Algo deu errado"
      description="Tente de novo em instantes. Se continuar, avise o time técnico."
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={unstable_retry}>Tentar novamente</Button>
          <Button href="/admin" variant="ghost">
            Dashboard
          </Button>
        </div>
      }
    />
  )
}
