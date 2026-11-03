import { ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Selo de pagamento seguro exibido nos checkouts da Crably. */
export function SecurePaymentBadge({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-2 rounded-xl border border-border bg-elevated px-3 py-2.5', className)}>
      <ShieldCheck size={15} className="shrink-0 text-success" aria-hidden="true" />
      <p className="type-small text-secondary">
        Pagamento seguro, protegido por <span className="font-bold text-foreground">Asaas</span>
      </p>
    </div>
  )
}

export default SecurePaymentBadge
