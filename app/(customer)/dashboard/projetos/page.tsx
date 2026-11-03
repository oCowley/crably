'use client'

import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where, Timestamp } from 'firebase/firestore'
import { ShoppingBag } from 'lucide-react'
import { db } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { useToast } from '@/components/ui/Toast'
import { OrderCard, OrderCardSkeleton } from '@/components/projects/OrderCard'
import { PendingOrderRow } from '@/components/projects/PendingOrderRow'
import type { DashboardOrder, ProjectStage } from '@/types'

async function confirmSession(sessionId: string): Promise<boolean> {
  try {
    const res = await fetch('/api/checkout/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })
    const data = (await res.json()) as { status?: string }
    return data.status === 'confirmed'
  } catch {
    return false
  }
}

export default function ProjetosPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [orders, setOrders] = useState<DashboardOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [verifying, setVerifying] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('pagamento') === 'analise') {
      window.history.replaceState({}, '', window.location.pathname)
      toast({ tone: 'sun', title: 'Pagamento em análise', description: 'A operadora está analisando o pagamento. Seu projeto é liberado assim que for aprovado.', duration: 8000 })
      return
    }
    if (params.get('success') !== 'true') return
    const sessionId = params.get('session_id')
    window.history.replaceState({}, '', window.location.pathname)
    toast({ tone: 'success', title: 'Pagamento confirmado', description: 'Seu projeto foi criado e nossa equipe já foi notificada.', duration: 6000 })
    if (sessionId) confirmSession(sessionId)
  }, [toast])

  const uid = user?.uid

  useEffect(() => {
    if (!uid) return
    const q = query(collection(db, 'orders'), where('userId', '==', uid))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const rows: DashboardOrder[] = snapshot.docs
          .filter((d) => d.data().productName !== undefined)
          .map((docSnap) => {
            const data = docSnap.data()
            const createdAtRaw = data.createdAt
            return {
              id: docSnap.id,
              userId: data.userId as string,
              assignedDevId: (data.assignedDevId as string | null) ?? null,
              productName: data.productName as string,
              productType: (data.productType as string) || '',
              projectName: (data.projectName as string) || '',
              briefing: (data.briefing as string) || '',
              reference: (data.reference as string) || '',
              prazo: (data.prazo as '14dias' | '7dias') || '14dias',
              price: (data.price as number) || 0,
              projectStage: (data.projectStage as ProjectStage) ?? 'briefing',
              deployUrl: (data.deployUrl as string | null) ?? null,
              meetLink: (data.meetLink as string | null) ?? null,
              meetDate: (data.meetDate as string | null) ?? null,
              revisionPaid: (data.revisionPaid as boolean) ?? false,
              devProgress: (data.devProgress as number) ?? 0,
              developmentStartedAt: null,
              checkoutId: (data.checkoutId as string) || '',
              deliveryUrl: (data.deliveryUrl as string | null) ?? null,
              createdAt: createdAtRaw instanceof Timestamp ? createdAtRaw.toDate() : new Date(),
            }
          })
        rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        setOrders(rows)
        setLoading(false)
      },
      (err) => {
        console.error('[projetos] Firestore listener error', err)
        setLoading(false)
      }
    )
    return unsubscribe
  }, [uid])

  async function handleVerifyOrder(order: DashboardOrder) {
    if (!order.checkoutId) return
    setVerifying(order.id)
    const ok = await confirmSession(order.checkoutId)
    if (!ok) toast({ tone: 'sun', title: 'Pagamento ainda não confirmado', description: 'Pode levar alguns minutos. Tente de novo em instantes.' })
    setTimeout(() => setVerifying(null), 1500)
  }

  const pendingOrders = orders.filter((o) => o.projectStage === 'pending_payment')
  const activeOrders = orders.filter((o) => o.projectStage !== 'pending_payment')

  return (
    <div className="space-y-8">
      <PageHeader
        title="Meus projetos"
        description="Acompanhe o andamento dos seus pedidos em tempo real."
        actions={
          <Button variant="secondary" href="/dashboard/contratar" iconLeft={ShoppingBag}>
            Contratar outro site
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-4">
          <OrderCardSkeleton />
          <OrderCardSkeleton />
        </div>
      ) : (
        <>
          {pendingOrders.length > 0 && (
            <section className="space-y-3" aria-label="Aguardando confirmação de pagamento">
              <p className="type-label text-muted">Aguardando confirmação de pagamento</p>
              {pendingOrders.map((order) => (
                <PendingOrderRow key={order.id} order={order} verifying={verifying === order.id} onVerify={handleVerifyOrder} />
              ))}
            </section>
          )}

          {activeOrders.length === 0 && pendingOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              tone="sun"
              title="Você ainda não tem projetos"
              description="Quando você contratar um site, ele aparece aqui com o progresso de cada etapa."
              action={
                <Button href="/dashboard/contratar" variant="sticker" tone="sun">
                  Contratar meu primeiro site
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
