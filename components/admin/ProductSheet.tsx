'use client'

import { useRef, useState, type FormEvent } from 'react'
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore'
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage'
import { Eye, ImageIcon, Link2, Plus, Save, Trash2, Upload, X } from 'lucide-react'
import { db, storage } from '@/lib/firebase'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Sheet } from '@/components/ui/Sheet'
import { Sticker } from '@/components/ui/Sticker'
import { Textarea } from '@/components/ui/Textarea'
import { IframePreview, normalizeUrl } from '@/components/product/IframePreview'
import { cn } from '@/lib/cn'
import type { ProductWithStats, Reference } from './types'

function toSlug(v: string) {
  return v
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

type ImageEntry = { kind: 'existing'; url: string } | { kind: 'pending'; file: File; localUrl: string } | { kind: 'empty' }

function ImageSlot({ entry, onFileSelect, onRemove, canRemove, disabled }: { entry: ImageEntry; onFileSelect: (f: File) => void; onRemove: () => void; canRemove: boolean; disabled?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const preview = entry.kind === 'existing' ? entry.url : entry.kind === 'pending' ? entry.localUrl : null

  return (
    <div className="group relative">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFileSelect(file)
          e.target.value = ''
        }}
      />
      {preview ? (
        <div className="relative h-28 overflow-hidden rounded-xl border border-border bg-inset">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-overlay/0 opacity-0 transition-[opacity,background-color] group-hover:bg-overlay/60 group-hover:opacity-100 group-focus-within:bg-overlay/60 group-focus-within:opacity-100">
            <Button type="button" size="icon" variant="secondary" onClick={() => inputRef.current?.click()} aria-label="Trocar imagem" disabled={disabled}>
              <Upload size={13} />
            </Button>
            {canRemove && (
              <Button type="button" size="icon" variant="secondary" onClick={onRemove} aria-label="Remover imagem" className="hover:text-danger" disabled={disabled}>
                <X size={13} />
              </Button>
            )}
          </div>
          {entry.kind === 'pending' && (
            <Sticker tone="sun" size="sm" className="absolute bottom-2 left-2">
              novo
            </Sticker>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
          className="press flex h-28 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface text-muted transition-colors hover:border-brand/40 hover:bg-elevated hover:text-secondary"
        >
          <Upload size={18} aria-hidden="true" />
          <span className="type-small">Upload</span>
        </button>
      )}
    </div>
  )
}

async function uploadImages(slug: string, entries: ImageEntry[]): Promise<string[]> {
  const urls: string[] = []
  for (const entry of entries) {
    if (entry.kind === 'existing') {
      urls.push(entry.url)
    } else if (entry.kind === 'pending') {
      const ext = entry.file.name.split('.').pop() ?? 'jpg'
      const path = `products/${slug}/${crypto.randomUUID()}.${ext}`
      const snap = await uploadBytes(storageRef(storage, path), entry.file)
      urls.push(await getDownloadURL(snap.ref))
    }
  }
  return urls
}

interface Props {
  open: boolean
  onClose: () => void
  product?: ProductWithStats | null
  onCreated?: (p: ProductWithStats) => void
  onUpdated?: (p: ProductWithStats) => void
  onBusy?: (b: boolean) => void
}

function ProductForm({ product, onCreated, onUpdated, onBusy }: Pick<Props, 'product' | 'onCreated' | 'onUpdated' | 'onBusy'>) {
  const isEdit = Boolean(product)
  const [name, setName] = useState(product?.name ?? '')
  const [slug, setSlug] = useState(product?.slug ?? '')
  const [slugEdited, setSlugEdited] = useState(isEdit)
  const [price, setPrice] = useState<number | null>(product?.price ?? null)
  const [description, setDescription] = useState(product?.description ?? '')
  const [images, setImages] = useState<ImageEntry[]>(product?.images?.length ? product.images.map((url) => ({ kind: 'existing' as const, url })) : [{ kind: 'empty' as const }])
  const [refs, setRefs] = useState<Reference[]>(product?.references?.length ? product.references : [{ title: '', url: '' }])
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function handleNameChange(v: string) {
    setName(v)
    if (!slugEdited) setSlug(toSlug(v))
  }

  const addImage = () => setImages((p) => [...p, { kind: 'empty' as const }])
  const setImageFile = (i: number, file: File) => {
    const localUrl = URL.createObjectURL(file)
    setImages((p) => p.map((e, j) => (j === i ? { kind: 'pending' as const, file, localUrl } : e)))
  }
  const removeImage = (i: number) => setImages((p) => p.filter((_, j) => j !== i))

  const addRef = () => setRefs((p) => [...p, { title: '', url: '' }])
  const updateRef = (i: number, field: keyof Reference, v: string) => setRefs((p) => p.map((r, j) => (j === i ? { ...r, [field]: v } : r)))
  const removeRef = (i: number) => setRefs((p) => p.filter((_, j) => j !== i))

  function validate() {
    const e: Record<string, string> = {}
    if (!name.trim()) e.name = 'Nome obrigatório.'
    if (!slug.trim()) e.slug = 'Slug obrigatório.'
    if (price === null || price <= 0) e.price = 'Informe um preço válido.'
    if (!description.trim()) e.description = 'Descrição obrigatória.'
    return e
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    setLoading(true)
    onBusy?.(true)
    try {
      const currentSlug = slug.trim()
      const uploadedImages = await uploadImages(currentSlug, images)
      const data = {
        name: name.trim(),
        slug: currentSlug,
        price: price!,
        description: description.trim(),
        images: uploadedImages,
        references: refs.filter((r) => r.url.trim()).map((r) => ({ title: r.title.trim(), url: r.url.trim() })),
      }
      if (isEdit && product) {
        await updateDoc(doc(db, 'products', product.id), data)
        onUpdated?.({ id: product.id, ...data, sales: product.sales })
      } else {
        const ref = await addDoc(collection(db, 'products'), data)
        onCreated?.({ id: ref.id, ...data, sales: 0 })
      }
    } catch {
      setErrors({ submit: `Erro ao ${isEdit ? 'salvar' : 'criar'} o site. Tente novamente.` })
    } finally {
      setLoading(false)
      onBusy?.(false)
    }
  }

  const uploadingLabel = images.some((e) => e.kind === 'pending') ? 'Enviando imagens' : isEdit ? 'Salvando' : 'Criando'

  return (
    <form id="product-form" onSubmit={handleSubmit} className="space-y-7 pt-2" aria-busy={loading}>
      <section className="space-y-4">
        <p className="type-label text-muted">Informações básicas</p>
        <Field label="Nome" required error={errors.name}>
          <Input value={name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Ex.: Agency Pro" disabled={loading} />
        </Field>
        <Field label="Slug" required hint={<span className="font-mono">/products/{slug || '…'}</span>} error={errors.slug}>
          <Input
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value)
              setSlugEdited(true)
            }}
            placeholder="agency-pro"
            mono
            disabled={loading}
          />
        </Field>
        <Field label="Preço" required hint="Em reais. O valor é guardado em centavos." error={errors.price}>
          <Input
            type="text"
            inputMode="numeric"
            placeholder="0,00"
            mono
            disabled={loading}
            value={price === null ? '' : (price / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '')
              setPrice(digits ? parseInt(digits, 10) : null)
            }}
          />
        </Field>
        <Field label="Descrição" required error={errors.description}>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="O que está incluído neste site." disabled={loading} />
        </Field>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="type-label flex items-center gap-1.5 text-muted">
            <ImageIcon size={12} aria-hidden="true" />
            Imagens
          </p>
          <Button type="button" size="sm" variant="ghost" iconLeft={Plus} onClick={addImage} disabled={loading}>
            Adicionar
          </Button>
        </div>
        <p className="type-small text-muted">Exibidas na página do produto. Sobem direto para o Firebase Storage.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((entry, i) => (
            <ImageSlot key={i} entry={entry} onFileSelect={(file) => setImageFile(i, file)} onRemove={() => removeImage(i)} canRemove={images.length > 1} disabled={loading} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="type-label flex items-center gap-1.5 text-muted">
            <Link2 size={12} aria-hidden="true" />
            Referências de preview
          </p>
          <Button type="button" size="sm" variant="ghost" iconLeft={Plus} onClick={addRef} disabled={loading}>
            Adicionar
          </Button>
        </div>
        <p className="type-small text-muted">Links que o cliente vê como exemplos dentro do painel.</p>
        {refs.map((r, i) => {
          const isPreviewing = previewUrl !== '' && previewUrl === normalizeUrl(r.url.trim())
          return (
            <div key={i} className={cn('space-y-2 rounded-xl border bg-surface p-3', isPreviewing ? 'border-cobalt/40' : 'border-border')}>
              <Input value={r.title} onChange={(e) => updateRef(i, 'title', e.target.value)} placeholder="Título (ex.: Versão desktop)" size="sm" disabled={loading} aria-label={`Título da referência ${i + 1}`} />
              <div className="flex items-center gap-2">
                <Input value={r.url} onChange={(e) => updateRef(i, 'url', e.target.value)} placeholder="https://exemplo.com" size="sm" mono disabled={loading} aria-label={`URL da referência ${i + 1}`} wrapperClassName="min-w-0 flex-1" />
                <Button type="button" size="icon" variant={isPreviewing ? 'secondary' : 'ghost'} onClick={() => setPreviewUrl(isPreviewing ? '' : normalizeUrl(r.url.trim()))} disabled={!r.url.trim() || loading} aria-label="Pré-visualizar">
                  <Eye size={15} />
                </Button>
                {refs.length > 1 && (
                  <Button type="button" size="icon" variant="ghost" onClick={() => removeRef(i)} disabled={loading} aria-label="Remover referência" className="hover:text-danger">
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
            </div>
          )
        })}
        {previewUrl && (
          <div className="space-y-1.5">
            <p className="type-label text-muted">Pré-visualização</p>
            <IframePreview url={previewUrl} height={280} />
          </div>
        )}
      </section>

      {errors.submit && (
        <p className="type-small rounded-xl border border-danger/25 bg-danger/10 px-3 py-2.5 text-danger" role="alert">
          {errors.submit}
        </p>
      )}

      {loading && <p className="type-small text-muted">{uploadingLabel}…</p>}
    </form>
  )
}

/** Criação e edição de um site (produto) em sheet lateral, com pré-visualização das referências. */
export function ProductSheet({ open, onClose, product, onCreated, onUpdated }: Props) {
  const [busy, setBusy] = useState(false)
  const isEdit = Boolean(product)
  return (
    <Sheet
      open={open}
      onClose={onClose}
      side="responsive"
      size="xl"
      dismissible={!busy}
      title={isEdit ? 'Editar site' : 'Novo site'}
      description="Dados, imagens e referências que o cliente vê."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancelar
          </Button>
          <Button type="submit" form="product-form" loading={busy} iconLeft={Save}>
            {isEdit ? 'Salvar alterações' : 'Criar site'}
          </Button>
        </>
      }
    >
      <ProductForm key={product?.id ?? 'new'} product={product} onCreated={onCreated} onUpdated={onUpdated} onBusy={setBusy} />
    </Sheet>
  )
}

export default ProductSheet
