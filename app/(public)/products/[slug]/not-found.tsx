import { SearchX } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { CTA } from '@/lib/cta'

export default function ProductNotFound() {
  return (
    <div className="px-4 pb-16 pt-28 sm:px-6 sm:pb-32 sm:pt-32">
      <div className="mx-auto max-w-2xl">
        <EmptyState
          icon={SearchX}
          title="Modelo não encontrado"
          description="O endereço pode ter mudado ou o modelo saiu do catálogo."
          action={
            <Button href="/products" variant="sticker" tone="sun">
              {CTA.verModelos}
            </Button>
          }
        />
      </div>
    </div>
  )
}
