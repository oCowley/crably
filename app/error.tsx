'use client'

import { useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'

export default function RootError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-lg">
        <EmptyState
          icon={AlertTriangle}
          tone="danger"
          title="Algo deu errado"
          description="Tente de novo em instantes. Se continuar, fale com a gente pelo WhatsApp."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={unstable_retry}>Tentar novamente</Button>
              <Button href="/" variant="ghost">
                Voltar ao início
              </Button>
            </div>
          }
        />
      </div>
    </div>
  )
}
