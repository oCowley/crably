'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where, type Timestamp } from 'firebase/firestore'
import { Briefcase, CheckCircle2, Clock, Code2, Plus, Wifi, X } from 'lucide-react'
import { db } from '@/lib/firebase'
import { createDevUser } from '@/lib/admin-auth'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import { Dot } from '@/components/ui/Dot'
import { EmptyState } from '@/components/ui/EmptyState'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Sticker } from '@/components/ui/Sticker'
import { useToast } from '@/components/ui/Toast'
import { DevCard, DEV_STATUS_LABELS, type Dev, type DevBase } from '@/components/admin/DevCard'
import { DEV_STATUS_TONE, type DevStatus } from '@/lib/status-styles'
import { cn } from '@/lib/cn'
import type { ProjectStatus } from '@/types'

/* ─── tipos ─────────────────────────────────────────────────────────────── */

type PresenceData = { isOnline: boolean; lastSeen: Timestamp | null }

type RichProject = { id: string; product: string; customer: string; status: ProjectStatus; date: string }

/* ─── constantes ────────────────────────────────────────────────────────── */

const ACTIVE_STATUSES = new Set<ProjectStatus>(['paid', 'queued', 'assigned', 'in_progress', 'review'])
const STALE_MS = 5 * 60_000

const ALL_SPECIALTIES = ['Next.js', 'React', 'TypeScript', 'Node.js', 'Tailwind', 'Firebase', 'Figma', 'CSS', 'UI/UX', 'Webflow']

/* Dados de demonstração enquanto não há devs cadastrados (F6). */
const MOCK_DEVS: Dev[] = [
  { id: 'mock-1', name: 'Lucas Fernandes', email: 'lucas@crably.dev', specialty: ['Next.js', 'React', 'TypeScript', 'Tailwind'], activeProjects: 3, completedProjects: 14, joinedAt: '2024-01-15', status: 'ocupado', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=11' },
  { id: 'mock-2', name: 'Ana Paula Costa', email: 'ana@crably.dev', specialty: ['UI/UX', 'Figma', 'CSS', 'React'], activeProjects: 1, completedProjects: 22, joinedAt: '2023-08-10', status: 'online', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=47' },
  { id: 'mock-3', name: 'Rafael Oliveira', email: 'rafael@crably.dev', specialty: ['Node.js', 'Firebase', 'TypeScript'], activeProjects: 0, completedProjects: 7, joinedAt: '2024-03-20', status: 'offline', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=13' },
  { id: 'mock-4', name: 'Carla Mendes', email: 'carla@crably.dev', specialty: ['Webflow', 'CSS', 'Figma'], activeProjects: 2, completedProjects: 9, joinedAt: '2024-02-01', status: 'ocupado', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=44' },
  { id: 'mock-5', name: 'Bruno Almeida', email: 'bruno@crably.dev', specialty: ['React', 'Next.js', 'Node.js', 'Firebase', 'TypeScript'], activeProjects: 0, completedProjects: 31, joinedAt: '2023-05-12', status: 'online', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: 'mock-6', name: 'Fernanda Lima', email: 'fernanda@crably.dev', specialty: ['UI/UX', 'Figma', 'React'], activeProjects: 1, completedProjects: 18, joinedAt: '2023-11-08', status: 'online', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=49' },
  { id: 'mock-7', name: 'Diego Souza', email: 'diego@crably.dev', specialty: ['Tailwind', 'CSS', 'Next.js'], activeProjects: 2, completedProjects: 5, joinedAt: '2024-04-15', status: 'ocupado', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=8' },
  { id: 'mock-8', name: 'Mariana Rocha', email: 'mariana@crably.dev', specialty: ['TypeScript', 'React', 'Node.js'], activeProjects: 0, completedProjects: 12, joinedAt: '2024-01-28', status: 'offline', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=56' },
  { id: 'mock-9', name: 'Pedro Nunes', email: 'pedro@crably.dev', specialty: ['Firebase', 'Node.js', 'TypeScript', 'React'], activeProjects: 4, completedProjects: 19, joinedAt: '2023-07-03', status: 'ocupado', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=15' },
  { id: 'mock-10', name: 'Isabela Torres', email: 'isabela@crably.dev', specialty: ['Next.js', 'Tailwind', 'UI/UX', 'Figma', 'CSS'], activeProjects: 0, completedProjects: 26, joinedAt: '2023-03-18', status: 'online', lastSeen: null, avatar: 'https://i.pravatar.cc/150?img=48' },
]

function resolveStatus(isOnline: boolean, lastSeen: Date | null, activeProjects: number): DevStatus {
  if (!isOnline) return 'offline'
  if (lastSeen && Date.now() - lastSeen.getTime() > STALE_MS) return 'offline'
  return activeProjects > 0 ? 'ocupado' : 'online'
}

/* ─── peças ─────────────────────────────────────────────────────────────── */

function SpecialtiesField({
  specialties,
  onToggle,
  customSkill,
  onCustomChange,
  onAddCustom,
  disabled,
}: {
  specialties: string[]
  onToggle: (s: string) => void
  customSkill: string
  onCustomChange: (v: string) => void
  onAddCustom: () => void
  disabled?: boolean
}) {
  const custom = specialties.filter((s) => !ALL_SPECIALTIES.includes(s))
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">Especialidades</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Especialidades">
        {ALL_SPECIALTIES.map((s) => {
          const on = specialties.includes(s)
          return (
            <button
              key={s}
              type="button"
              onClick={() => onToggle(s)}
              aria-pressed={on}
              disabled={disabled}
              className={cn(
                'press rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                on ? 'border-cobalt bg-cobalt/10 text-cobalt' : 'border-border bg-surface text-muted hover:border-border-strong hover:text-secondary'
              )}
            >
              {s}
            </button>
          )
        })}
      </div>
      <div className="flex gap-2">
        <Input
          value={customSkill}
          onChange={(e) => onCustomChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onAddCustom()
            }
          }}
          placeholder="Outra habilidade"
          size="sm"
          disabled={disabled}
          aria-label="Outra habilidade"
        />
        <Button type="button" size="sm" variant="secondary" onClick={onAddCustom} disabled={disabled || !customSkill.trim()}>
          Adicionar
        </Button>
      </div>
      {custom.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {custom.map((s) => (
            <span key={s} className="flex items-center gap-1 rounded-full border border-cobalt bg-cobalt/10 px-2.5 py-1 text-xs font-medium text-cobalt">
              {s}
              <button type="button" onClick={() => onToggle(s)} className="rounded-full p-0.5 transition-colors hover:text-foreground" aria-label={`Remover ${s}`}>
                <X size={10} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function useSpecialties(initial: string[]) {
  const [specialties, setSpecialties] = useState<string[]>(initial)
  const [customSkill, setCustomSkill] = useState('')
  function toggle(s: string) {
    setSpecialties((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }
  function addCustom() {
    const t = customSkill.trim()
    if (t && !specialties.includes(t)) setSpecialties((prev) => [...prev, t])
    setCustomSkill('')
  }
  return { specialties, customSkill, setCustomSkill, toggle, addCustom }
}

/* ─── formulários dos modais ───────────────────────────────────────────── */

function CreateDevForm({ onSuccess, onBusy }: { onSuccess: () => void; onBusy: (b: boolean) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [firebaseError, setFirebaseError] = useState('')
  const [loading, setLoading] = useState(false)
  const sp = useSpecialties([])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setPasswordError('')
    setFirebaseError('')
    if (password.length < 6) {
      setPasswordError('Mínimo 6 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setPasswordError('As senhas não coincidem.')
      return
    }
    setLoading(true)
    onBusy(true)
    const result = await createDevUser({ email: email.trim(), password, name: name.trim(), specialty: sp.specialties })
    setLoading(false)
    onBusy(false)
    if (!result.success) {
      setFirebaseError(result.error)
      return
    }
    onSuccess()
  }

  return (
    <form id="dev-create-form" onSubmit={handleSubmit} className="space-y-4 pt-2">
      <Field label="Nome completo" required>
        <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: João Silva" disabled={loading} />
      </Field>
      <Field label="E-mail" required>
        <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="dev@crably.dev" disabled={loading} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Senha" required>
          <PasswordInput required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" disabled={loading} />
        </Field>
        <Field label="Confirmar senha" required error={passwordError || undefined}>
          <PasswordInput required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repita a senha" disabled={loading} />
        </Field>
      </div>
      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-elevated p-3">
        <Wifi size={14} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
        <p className="type-small leading-relaxed text-muted">
          Presença detectada automaticamente: <span className="text-success">disponível</span> quando online sem projetos, <span className="text-sun-text">ocupado</span> com projetos ativos.
        </p>
      </div>
      <SpecialtiesField specialties={sp.specialties} onToggle={sp.toggle} customSkill={sp.customSkill} onCustomChange={sp.setCustomSkill} onAddCustom={sp.addCustom} disabled={loading} />
      {firebaseError && (
        <p className="type-small rounded-xl border border-danger/25 bg-danger/10 px-3 py-2 text-danger" role="alert">
          {firebaseError}
        </p>
      )}
    </form>
  )
}

function EditDevForm({ dev, onSuccess, onBusy }: { dev: Dev; onSuccess: () => void; onBusy: (b: boolean) => void }) {
  const [name, setName] = useState(dev.name)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const sp = useSpecialties(dev.specialty)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    onBusy(true)
    setError('')
    try {
      await updateDoc(doc(db, 'users', dev.id), { name: name.trim(), specialty: sp.specialties, updatedAt: serverTimestamp() })
      onSuccess()
    } catch {
      setError('Erro ao salvar. Tente novamente.')
      setLoading(false)
      onBusy(false)
    }
  }

  return (
    <form id="dev-edit-form" onSubmit={handleSubmit} className="space-y-4 pt-2">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-3.5">
        <Avatar name={name || dev.name} src={dev.avatar} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{name || dev.name}</p>
          <p className="truncate type-small text-muted">{dev.email}</p>
        </div>
      </div>
      <Field label="Nome completo" required>
        <Input required value={name} onChange={(e) => setName(e.target.value)} disabled={loading} />
      </Field>
      <SpecialtiesField specialties={sp.specialties} onToggle={sp.toggle} customSkill={sp.customSkill} onCustomChange={sp.setCustomSkill} onAddCustom={sp.addCustom} disabled={loading} />
      {error && (
        <p className="type-small text-danger" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

function ProjectGroup({ icon: Icon, label, tone, rows }: { icon: typeof Clock; label: string; tone: string; rows: RichProject[] }) {
  return (
    <div>
      <p className={cn('type-label mb-2 flex items-center gap-1.5', tone)}>
        <Icon size={12} aria-hidden="true" />
        {label}
      </p>
      <ul className="space-y-2">
        {rows.map((p) => (
          <li key={p.id} className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{p.product}</p>
              <p className="truncate type-small text-muted">{p.customer}</p>
            </div>
            <span className="hidden type-small text-muted sm:block">{p.date}</span>
            <StatusBadge status={p.status} size="sm" />
          </li>
        ))}
      </ul>
    </div>
  )
}

function ProjectsList({ dev }: { dev: Dev }) {
  const [projects, setProjects] = useState<RichProject[]>([])
  const [loading, setLoading] = useState(!dev.id.startsWith('mock-'))
  const [error, setError] = useState('')

  useEffect(() => {
    if (dev.id.startsWith('mock-')) return
    let alive = true
    async function load() {
      try {
        const ordersSnap = await getDocs(query(collection(db, 'orders'), where('assignedDevId', '==', dev.id)))
        if (ordersSnap.empty) return
        const orders = ordersSnap.docs.map((d) => ({
          id: d.id,
          productId: d.data().productId as string,
          userId: d.data().userId as string,
          projectStatus: d.data().projectStatus as ProjectStatus,
          createdAt: d.data().createdAt as Timestamp | null,
        }))
        const productIds = [...new Set(orders.map((o) => o.productId))]
        const customerIds = [...new Set(orders.map((o) => o.userId))]
        const [productDocs, customerDocs] = await Promise.all([
          Promise.all(productIds.map((id) => getDoc(doc(db, 'products', id)))),
          Promise.all(customerIds.map((id) => getDoc(doc(db, 'users', id)))),
        ])
        const productMap = Object.fromEntries(productDocs.map((d) => [d.id, d.data()?.name ?? d.id]))
        const customerMap = Object.fromEntries(customerDocs.map((d) => [d.id, d.data()?.name ?? d.data()?.email ?? d.id]))
        if (!alive) return
        setProjects(
          orders.map((o) => ({
            id: o.id,
            product: productMap[o.productId] ?? o.productId,
            customer: customerMap[o.userId] ?? o.userId,
            status: o.projectStatus ?? 'queued',
            date: o.createdAt?.toDate().toLocaleDateString('pt-BR') ?? 'Sem data',
          }))
        )
      } catch {
        if (alive) setError('Erro ao carregar projetos.')
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => {
      alive = false
    }
  }, [dev.id])

  const active = projects.filter((p) => ACTIVE_STATUSES.has(p.status))
  const finished = projects.filter((p) => !ACTIVE_STATUSES.has(p.status))

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }
  if (error) return <p className="type-body-sm py-8 text-center text-danger">{error}</p>
  if (projects.length === 0) return <EmptyState icon={Briefcase} size="sm" title="Nenhum projeto atribuído" />
  return (
    <div className="space-y-5 pt-2">
      {active.length > 0 && <ProjectGroup icon={Clock} label="Em andamento" tone="text-cobalt" rows={active} />}
      {finished.length > 0 && <ProjectGroup icon={CheckCircle2} label="Concluídos" tone="text-success" rows={finished} />}
    </div>
  )
}

/* ─── página ────────────────────────────────────────────────────────────── */

type FilterTab = 'todos' | DevStatus

export default function DevsPage() {
  const { toast } = useToast()
  const [devBase, setDevBase] = useState<Map<string, DevBase>>(new Map())
  const [presence, setPresence] = useState<Map<string, PresenceData>>(new Map())
  const [pageLoading, setPageLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [filter, setFilter] = useState<FilterTab>('todos')
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<Dev | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleting, setDeleting] = useState<Dev | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [projectsDev, setProjectsDev] = useState<Dev | null>(null)
  const [projectsOpen, setProjectsOpen] = useState(false)

  useEffect(() => {
    const devsQ = query(collection(db, 'users'), where('role', '==', 'developer'))
    const unsub = onSnapshot(
      devsQ,
      async (snap) => {
        try {
          const ordersSnap = await getDocs(collection(db, 'orders'))
          const allOrders = ordersSnap.docs.map((d) => ({
            assignedDevId: (d.data().assignedDevId ?? '') as string,
            projectStatus: d.data().projectStatus as ProjectStatus,
          }))
          const map = new Map<string, DevBase>()
          snap.docs.forEach((d) => {
            const data = d.data()
            const mine = allOrders.filter((o) => o.assignedDevId === d.id)
            map.set(d.id, {
              id: d.id,
              name: data.name ?? '',
              email: data.email ?? '',
              specialty: data.specialty ?? [],
              activeProjects: mine.filter((o) => ACTIVE_STATUSES.has(o.projectStatus)).length,
              completedProjects: mine.filter((o) => o.projectStatus === 'completed' || o.projectStatus === 'delivered').length,
              joinedAt: data.createdAt?.toDate().toISOString().slice(0, 10) ?? 'Sem data',
            })
          })
          setDevBase(map)
        } catch {
          setPageError('Erro ao calcular estatísticas.')
        } finally {
          setPageLoading(false)
        }
      },
      () => {
        setPageError('Erro ao carregar.')
        setPageLoading(false)
      }
    )
    return unsub
  }, [])

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'presence'), (snap) => {
      const map = new Map<string, PresenceData>()
      snap.docs.forEach((d) => {
        map.set(d.id, { isOnline: d.data().isOnline ?? false, lastSeen: d.data().lastSeen ?? null })
      })
      setPresence(map)
    })
    return unsub
  }, [])

  const realDevs: Dev[] = useMemo(
    () =>
      Array.from(devBase.values()).map((base) => {
        const p = presence.get(base.id)
        const lastSeen = p?.lastSeen?.toDate() ?? null
        return { ...base, status: resolveStatus(p?.isOnline ?? false, lastSeen, base.activeProjects), lastSeen }
      }),
    [devBase, presence]
  )

  const isDemo = !pageLoading && realDevs.length === 0
  const devs = isDemo ? MOCK_DEVS : realDevs
  const filtered = filter === 'todos' ? devs : devs.filter((d) => d.status === filter)

  const filterTabs: { key: FilterTab; label: string; count: number }[] = [
    { key: 'todos', label: 'Todos', count: devs.length },
    { key: 'online', label: 'Disponível', count: devs.filter((d) => d.status === 'online').length },
    { key: 'ocupado', label: 'Ocupado', count: devs.filter((d) => d.status === 'ocupado').length },
    { key: 'offline', label: 'Offline', count: devs.filter((d) => d.status === 'offline').length },
  ]

  async function handleDelete(dev: Dev) {
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await deleteDoc(doc(db, 'users', dev.id))
      setDeleteOpen(false)
      toast({ tone: 'neutral', title: 'Dev removido', description: dev.name })
    } catch {
      setDeleteError('Erro ao excluir.')
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Equipe"
        title="Desenvolvedores"
        meta={
          !pageLoading && (
            <>
              <Badge tone="neutral" mono>
                {devs.length} {devs.length === 1 ? 'dev' : 'devs'}
              </Badge>
              {isDemo && (
                <Sticker tone="sun" size="sm">
                  Dados de exemplo
                </Sticker>
              )}
            </>
          )
        }
        actions={
          <Button iconLeft={Plus} onClick={() => setCreating(true)}>
            Cadastrar dev
          </Button>
        }
      />

      {!pageLoading && devs.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por presença">
          {filterTabs.map(({ key, label, count }) => {
            const on = filter === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                aria-pressed={on}
                className={cn(
                  'press flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  on ? 'border-brand/40 bg-brand/10 text-foreground' : 'border-transparent text-muted hover:text-secondary'
                )}
              >
                {key !== 'todos' && <Dot tone={DEV_STATUS_TONE[key]} pulse={on && key === 'online'} size={6} />}
                {label}
                <span className="font-mono text-muted">{count}</span>
              </button>
            )
          })}
        </div>
      )}

      {pageLoading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : pageError ? (
        <EmptyState icon={Code2} tone="danger" title={pageError} />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Code2} title={filter === 'todos' ? 'Nenhum dev cadastrado ainda' : `Nenhum dev ${DEV_STATUS_LABELS[filter as DevStatus].toLowerCase()}`} />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {filtered.map((dev) => (
            <DevCard
              key={dev.id}
              dev={dev}
              onEdit={(d) => {
                setEditing(d)
                setEditOpen(true)
              }}
              onDelete={(d) => {
                setDeleting(d)
                setDeleteError('')
                setDeleteOpen(true)
              }}
              onViewProjects={(d) => {
                setProjectsDev(d)
                setProjectsOpen(true)
              }}
            />
          ))}
        </div>
      )}

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        size="md"
        dismissible={!busy}
        title="Cadastrar dev"
        description="Cria um acesso na plataforma."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreating(false)} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" form="dev-create-form" loading={busy}>
              Cadastrar
            </Button>
          </>
        }
      >
        <CreateDevForm
          onBusy={setBusy}
          onSuccess={() => {
            setCreating(false)
            toast({ tone: 'success', title: 'Dev cadastrado' })
          }}
        />
      </Modal>

      <Modal
        open={editOpen && Boolean(editing)}
        onClose={() => setEditOpen(false)}
        size="md"
        dismissible={!busy}
        title="Editar dev"
        description={editing?.email}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditOpen(false)} disabled={busy}>
              Cancelar
            </Button>
            <Button type="submit" form="dev-edit-form" loading={busy}>
              Salvar
            </Button>
          </>
        }
      >
        {editing && (
          <EditDevForm
            key={editing.id}
            dev={editing}
            onBusy={setBusy}
            onSuccess={() => {
              setEditOpen(false)
              setBusy(false)
              toast({ tone: 'success', title: 'Dev atualizado' })
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => deleting && handleDelete(deleting)}
        loading={deleteBusy}
        error={deleteError || null}
        title="Excluir dev?"
        description={
          deleting ? (
            <>
              O cadastro de <span className="font-medium text-foreground">{deleting.name}</span> será removido permanentemente. A conta de autenticação precisa ser removida manualmente no Firebase.
            </>
          ) : undefined
        }
        confirmLabel="Excluir"
      />

      <Modal open={projectsOpen && Boolean(projectsDev)} onClose={() => setProjectsOpen(false)} size="md" title={projectsDev ? `Projetos de ${projectsDev.name}` : undefined} description={projectsDev?.email}>
        {projectsDev && <ProjectsList key={projectsDev.id} dev={projectsDev} />}
      </Modal>
    </div>
  )
}
