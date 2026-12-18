'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { collection, deleteDoc, doc, getDocs } from 'firebase/firestore'
import { ExternalLink, ImageOff, LayoutTemplate, Link2, Pencil, Plus, Trash2 } from 'lucide-react'
import { db } from '@/lib/firebase'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { Sticker } from '@/components/ui/Sticker'
import { useToast } from '@/components/ui/Toast'
import { ProductSheet } from '@/components/admin/ProductSheet'
import type { ProductWithStats } from '@/components/admin/types'
import { paymentOf, productIdOf } from '@/lib/order-status'
import { formatBRL } from '@/lib/pricing'

export default function TemplatesPage() {
  const { toast } = useToast()
  const [products, setProducts] = useState<ProductWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<ProductWithStats | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ProductWithStats | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [productsSnap, ordersSnap] = await Promise.all([getDocs(collection(db, 'products')), getDocs(collection(db, 'orders'))])

        const salesMap: Record<string, number> = {}
        ordersSnap.forEach((d) => {
          const productId = productIdOf(d.data())
          if (productId && paymentOf(d.data()) === 'paid') salesMap[productId] = (salesMap[productId] ?? 0) + 1
        })

        const list: ProductWithStats[] = productsSnap.docs.map((d) => {
          const data = d.data() as Omit<ProductWithStats, 'id' | 'sales'>
          return { id: d.id, ...data, images: data.images ?? [], references: data.references ?? [], sales: salesMap[d.id] ?? 0 }
        })

        setProducts(list)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  function openCreate() {
    setEditing(null)
    setSheetOpen(true)
  }
  function openEdit(p: ProductWithStats) {
    setEditing(p)
    setSheetOpen(true)
  }

  function handleCreated(product: ProductWithStats) {
    setProducts((prev) => [product, ...prev])
    setSheetOpen(false)
    toast({ tone: 'success', title: 'Site criado', description: product.name })
  }

  function handleUpdated(product: ProductWithStats) {
    setProducts((prev) => prev.map((p) => (p.id === product.id ? product : p)))
    setSheetOpen(false)
    toast({ tone: 'success', title: 'Site atualizado', description: product.name })
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteDoc(doc(db, 'products', deleteTarget.id))
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      setDeleteOpen(false)
      toast({ tone: 'neutral', title: 'Site removido', description: deleteTarget.name })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível remover o site' })
    } finally {
      setDeleting(false)
    }
  }

  const totalVendas = products.reduce((s, p) => s + p.sales, 0)
  const semVendas = products.filter((p) => p.sales === 0).length

  return (
    <div className="space-y-8">
      <PageHeader
        title="Sites"
        description="Gerencie os modelos disponíveis na loja."
        actions={
          <Button iconLeft={Plus} onClick={openCreate}>
            Novo site
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Sites cadastrados" value={products.length} tone="neutral" icon={LayoutTemplate} loading={loading} />
        <StatCard label="Total de vendas" value={totalVendas} tone="brand" loading={loading} />
        <StatCard label="Sem vendas" value={semVendas} tone="brand" loading={loading} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={LayoutTemplate}
          title="Nenhum site cadastrado ainda"
          description="Cadastre o primeiro modelo para ele aparecer na loja."
          action={
            <Button iconLeft={Plus} onClick={openCreate}>
              Novo site
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} as="article" padding="none" className="flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] bg-inset">
                {product.images[0] ? (
                  <Image src={product.images[0]} alt={product.name} fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="object-cover object-top" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
                    <ImageOff size={22} aria-hidden="true" />
                    <span className="type-small">Sem imagem</span>
                  </div>
                )}
                <a
                  href={`/products/${product.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bar text-foreground"
                  aria-label={`Abrir ${product.name} na loja`}
                >
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-5">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-bold text-foreground">{product.name}</h3>
                  <p className="type-body-sm mt-0.5 line-clamp-2 text-muted">{product.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Sticker tone={product.sales > 0 ? 'surface' : 'sun'} size="sm">
                    {product.sales} {product.sales === 1 ? 'venda' : 'vendas'}
                  </Sticker>
                  {product.references.length > 0 && (
                    <Badge tone="neutral" size="sm" icon={Link2}>
                      {product.references.length} {product.references.length === 1 ? 'referência' : 'referências'}
                    </Badge>
                  )}
                  <span className="ml-auto font-display text-base font-bold tabular-nums text-foreground">{formatBRL(product.price)}</span>
                </div>

                <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <Button size="sm" variant="secondary" iconLeft={Pencil} onClick={() => openEdit(product)}>
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    iconLeft={Trash2}
                    onClick={() => {
                      setDeleteTarget(product)
                      setDeleteOpen(true)
                    }}
                    className="text-danger hover:text-danger"
                  >
                    Remover
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ProductSheet open={sheetOpen} onClose={() => setSheetOpen(false)} product={editing} onCreated={handleCreated} onUpdated={handleUpdated} />

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        icon={Trash2}
        title="Remover site?"
        description={
          deleteTarget ? (
            <>
              <span className="font-medium text-foreground">{deleteTarget.name}</span> sai da loja. Esta ação não pode ser desfeita.
            </>
          ) : undefined
        }
        confirmLabel="Remover"
      />
    </div>
  )
}
