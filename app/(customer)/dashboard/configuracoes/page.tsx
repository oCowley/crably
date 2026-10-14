'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { sendPasswordResetEmail, updateProfile } from 'firebase/auth'
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage'
import { Camera, KeyRound, LogOut, Save, ShieldCheck, UserRound } from 'lucide-react'
import { auth, db, storage } from '@/lib/firebase'
import { useAuth } from '@/contexts/AuthContext'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { Spinner } from '@/components/ui/Spinner'
import { useToast } from '@/components/ui/Toast'
import { maskDocument, maskPhone } from '@/lib/masks'
import { cn } from '@/lib/cn'

interface FormData {
  cpf: string
  phone: string
  birthDate: string
}

export default function ConfiguracoesPage() {
  const { user, profile, logout, refreshUser } = useAuth()
  const router = useRouter()
  const { toast } = useToast()

  const [form, setForm] = useState<FormData>({ cpf: '', phone: '', birthDate: '' })
  const [saving, setSaving] = useState(false)
  const [passwordSent, setPasswordSent] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [localPhotoUrl, setLocalPhotoUrl] = useState<string | null>(null)
  const [loggingOut, setLoggingOut] = useState(false)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const uid = user?.uid

  useEffect(() => {
    if (!uid) return

    async function loadProfile() {
      try {
        const snap = await getDoc(doc(db, 'users', uid as string))
        if (snap.exists()) {
          const data = snap.data()
          setForm({
            cpf: maskDocument((data.cpf as string) || ''),
            phone: maskPhone((data.phone as string) || ''),
            birthDate: (data.birthDate as string) || '',
          })
        }
      } finally {
        setLoadingData(false)
      }
    }

    loadProfile()
  }, [uid])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          name: profile?.name ?? '',
          email: user.email,
          // Remove máscara antes de persistir
          cpf: form.cpf.replace(/\D/g, ''),
          phone: form.phone.replace(/\D/g, ''),
          birthDate: form.birthDate,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      )
      toast({ tone: 'success', title: 'Dados salvos' })
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível salvar', description: 'Tente novamente em instantes.' })
    } finally {
      setSaving(false)
    }
  }

  async function handlePasswordReset() {
    if (!user?.email) return
    try {
      await sendPasswordResetEmail(auth, user.email)
      setPasswordSent(true)
      toast({ tone: 'success', title: 'E-mail enviado', description: `Link de redefinição enviado para ${user.email}.` })
      setTimeout(() => setPasswordSent(false), 5000)
    } catch {
      toast({ tone: 'danger', title: 'Não foi possível enviar o e-mail' })
    }
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !user) return
    e.target.value = ''

    const preview = URL.createObjectURL(file)
    setLocalPhotoUrl(preview)
    setUploadingPhoto(true)
    try {
      const ext = file.name.split('.').pop() ?? 'jpg'
      const path = `users/${user.uid}/avatar.${ext}`
      const snap = await uploadBytes(storageRef(storage, path), file)
      const url = await getDownloadURL(snap.ref)
      await updateProfile(user, { photoURL: url })
      await setDoc(doc(db, 'users', user.uid), { photoURL: url }, { merge: true })
      await refreshUser()
      toast({ tone: 'success', title: 'Foto atualizada' })
    } catch {
      setLocalPhotoUrl(null)
      toast({ tone: 'danger', title: 'Não foi possível enviar a foto' })
    } finally {
      setUploadingPhoto(false)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    await logout()
    router.push('/')
  }

  if (loadingData) {
    return (
      <div className="space-y-8" aria-busy="true">
        <div className="space-y-2">
          <Skeleton className="h-8 w-44" />
          <Skeleton variant="text" className="w-64" />
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        <Skeleton className="h-20 rounded-2xl" />
      </div>
    )
  }

  const providerId = user?.providerData?.[0]?.providerId
  const createdAt = user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString('pt-BR') : null

  return (
    <div className="space-y-8">
      <PageHeader title="Configurações" description="Gerencie seus dados e preferências." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Dados pessoais */}
        <Card as="section" padding="none" className="flex flex-col p-5" aria-labelledby="dados-title">
          <CardHeader icon={UserRound} title={<span id="dados-title">Dados pessoais</span>} description="Usados na emissão do pagamento." />

          <div className="mt-5 flex items-center gap-4 border-b border-border pb-5">
            <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="group press relative shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
              aria-label={uploadingPhoto ? 'Enviando foto' : 'Trocar foto de perfil'}
            >
              <Avatar name={profile?.name ?? '?'} src={localPhotoUrl ?? user?.photoURL} size="lg" />
              <span
                className={cn(
                  'absolute inset-0 flex items-center justify-center rounded-full bg-ink-fixed/60 text-paper-fixed transition-opacity',
                  uploadingPhoto ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                )}
                aria-hidden="true"
              >
                {uploadingPhoto ? <Spinner size="sm" /> : <Camera size={16} />}
              </span>
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{profile?.name}</p>
              <p className="type-small mt-0.5 truncate text-muted">{user?.email}</p>
              <p className="type-small mt-1.5 text-muted">{uploadingPhoto ? 'Enviando foto…' : 'Clique no avatar para trocar a foto'}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-5 flex flex-1 flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Nome">
                <Input disabled value={profile?.name ?? ''} />
              </Field>
              <Field label="E-mail">
                <Input disabled value={user?.email ?? ''} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="CPF ou CNPJ" required>
                <Input
                  required
                  value={form.cpf}
                  onChange={(e) => setForm((p) => ({ ...p, cpf: maskDocument(e.target.value) }))}
                  placeholder="000.000.000-00"
                  inputMode="numeric"
                  mono
                />
              </Field>
              <Field label="Nascimento" required>
                <Input required type="date" value={form.birthDate} onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))} />
              </Field>
            </div>

            <Field label="Telefone">
              <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: maskPhone(e.target.value) }))} placeholder="(11) 99999-9999" inputMode="numeric" />
            </Field>

            <div className="mt-auto pt-2">
              <Button type="submit" loading={saving} iconLeft={Save}>
                Salvar alterações
              </Button>
            </div>
          </form>
        </Card>

        {/* Segurança */}
        <Card as="section" padding="none" className="flex flex-col p-5" aria-labelledby="seguranca-title">
          <CardHeader icon={ShieldCheck} iconTone="cobalt" title={<span id="seguranca-title">Segurança</span>} description="Acesso e identidade da conta." />

          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-border bg-elevated p-4">
              <p className="text-sm font-semibold text-foreground">Redefinir senha</p>
              <p className="type-small mt-1 leading-relaxed text-muted">
                Enviamos um link de redefinição para <span className="text-secondary">{user?.email}</span>.
              </p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={handlePasswordReset} disabled={passwordSent} iconLeft={KeyRound}>
                {passwordSent ? 'E-mail enviado' : 'Enviar link'}
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-4">
              <div>
                <p className="text-sm font-semibold text-foreground">Autenticação</p>
                <p className="type-small mt-1 text-muted">Como você entra na sua conta.</p>
              </div>
              <Badge tone="cobalt" size="sm">
                {providerId === 'google.com' ? 'Google' : 'E-mail e senha'}
              </Badge>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-4">
              <div>
                <p className="text-sm font-semibold text-foreground">Conta criada em</p>
                <p className="type-small mt-1 text-muted">Data do seu cadastro na Crably.</p>
              </div>
              <span className="font-mono text-sm text-secondary">{createdAt ?? 'Indisponível'}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Sessão */}
      <Card as="section" padding="none" className="flex flex-wrap items-center justify-between gap-4 p-5" aria-labelledby="sessao-title">
        <div>
          <p id="sessao-title" className="text-sm font-semibold text-foreground">
            Sessão
          </p>
          <p className="type-small mt-1 text-muted">Encerra sua sessão atual e volta para a página inicial.</p>
        </div>
        <Button variant="danger" onClick={handleLogout} loading={loggingOut} iconLeft={LogOut}>
          Sair da conta
        </Button>
      </Card>
    </div>
  )
}
