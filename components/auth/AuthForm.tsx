'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'
import { CheckCircle2 } from 'lucide-react'
import { auth } from '@/lib/firebase'
import { createUserProfile, getUserProfile } from '@/lib/auth'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { cn } from '@/lib/cn'

const ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'E-mail já cadastrado.',
  'auth/weak-password': 'Senha fraca. Use pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
  'auth/invalid-email': 'E-mail inválido.',
}

type Strength = { score: number; label: string; tone: string }

function getPasswordStrength(pwd: string): Strength {
  if (!pwd) return { score: 0, label: '', tone: '' }
  let score = 0
  if (pwd.length >= 8) score++
  if (pwd.length >= 12) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++
  if (score <= 2) return { score: Math.max(1, score), label: score <= 1 ? 'Muito fraca' : 'Fraca', tone: 'bg-danger' }
  if (score === 3) return { score, label: 'Razoável', tone: 'bg-warning' }
  return { score, label: score === 4 ? 'Forte' : 'Muito forte', tone: 'bg-success' }
}

export type AuthMode = 'login' | 'register' | 'reset'

interface AuthFormProps {
  initialMode?: 'login' | 'register'
  /** Texto opcional abaixo do título (ex.: nome do produto escolhido). */
  subtitle?: string
  onSuccess: (info: { isStaff: boolean }) => void
}

const TITLES: Record<AuthMode, string> = {
  login: 'Bem-vindo de volta',
  register: 'Crie sua conta',
  reset: 'Recuperar senha',
}

const SUBTITLES: Record<AuthMode, string> = {
  login: 'Entre para acompanhar seus pedidos e projetos.',
  register: 'Leva menos de um minuto.',
  reset: 'Enviamos um link para redefinir sua senha.',
}

export default function AuthForm({ initialMode = 'login', subtitle, onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [resetSent, setResetSent] = useState(false)

  const strength = useMemo(() => getPasswordStrength(password), [password])
  const passwordsMatch = confirmPassword === '' || password === confirmPassword

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (mode === 'register' && password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }
    setLoading(true)
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email)
        setResetSent(true)
        setLoading(false)
        return
      }
      if (mode === 'register') {
        const { user } = await createUserWithEmailAndPassword(auth, email, password)
        await createUserProfile(user.uid, email, name.trim())
        onSuccess({ isStaff: false })
      } else {
        const { user } = await signInWithEmailAndPassword(auth, email, password)
        const profile = await getUserProfile(user.uid)
        onSuccess({ isStaff: profile?.role === 'admin' || profile?.role === 'developer' })
      }
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? ''
      setError(ERROR_MESSAGES[code] ?? 'Erro inesperado. Tente novamente.')
      setLoading(false)
    }
  }

  function switchMode(next: AuthMode) {
    setMode(next)
    setError('')
    setResetSent(false)
    setName('')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
  }

  return (
    <div key={mode} className="animate-fade-up">
      <div className="mb-8 text-center">
        <Image src="/images/icone-crably.png" alt="Crably" width={40} height={40} className="mx-auto mb-4 h-10 w-10 rounded-xl shadow-glow-sm" />
        <h1 className="type-h3 text-foreground">{TITLES[mode]}</h1>
        <p className="type-body-sm mt-1.5 text-secondary">{subtitle ?? SUBTITLES[mode]}</p>
      </div>

      {resetSent ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success" role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            Link enviado. Verifique sua caixa de entrada.
          </div>
          <Button variant="ghost" className="w-full" onClick={() => switchMode('login')}>
            Voltar para o login
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
          {mode === 'register' && (
            <Field label="Nome" required>
              <Input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" autoComplete="name" />
            </Field>
          )}

          <Field label="E-mail" required>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" autoComplete="email" />
          </Field>

          {mode !== 'reset' && (
            <>
              <Field
                label={
                  <span className="flex flex-1 items-center justify-between">
                    Senha
                    {mode === 'login' && (
                      <button type="button" onClick={() => switchMode('reset')} className="text-xs font-medium text-muted transition-colors hover:text-brand-ink">
                        Esqueceu a senha?
                      </button>
                    )}
                  </span>
                }
                required
                hint={mode === 'register' && password.length > 0 && strength.score < 3 ? 'Use maiúsculas, números e símbolos.' : undefined}
              >
                <PasswordInput
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 6 caracteres"
                  minLength={6}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </Field>

              {mode === 'register' && password.length > 0 && (
                <div className="space-y-1.5" aria-live="polite">
                  <div className="flex gap-1" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span key={i} className={cn('h-1 flex-1 rounded-full transition-colors duration-300', i <= strength.score ? strength.tone : 'bg-elevated')} />
                    ))}
                  </div>
                  <p className="type-small text-muted">
                    Força da senha: <span className="font-medium text-foreground">{strength.label}</span>
                  </p>
                </div>
              )}

              {mode === 'register' && (
                <Field label="Confirmar senha" required error={!passwordsMatch ? 'As senhas não coincidem.' : undefined}>
                  <PasswordInput value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repita a senha" autoComplete="new-password" />
                </Field>
              )}
            </>
          )}

          {error && (
            <div className="rounded-xl border border-danger/25 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" className="cta-glow mt-2 w-full" loading={loading} disabled={mode === 'register' && !passwordsMatch}>
            {mode === 'login' && 'Entrar'}
            {mode === 'register' && 'Criar conta'}
            {mode === 'reset' && 'Enviar link de recuperação'}
          </Button>

          <div className="mt-2 text-center">
            {mode === 'reset' ? (
              <button type="button" onClick={() => switchMode('login')} className="text-sm text-muted transition-colors hover:text-brand-ink">
                Voltar para o login
              </button>
            ) : (
              <p className="text-sm text-muted">
                {mode === 'login' ? 'Não tem uma conta? ' : 'Já tem uma conta? '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="font-semibold text-brand-ink transition-colors hover:text-brand"
                >
                  {mode === 'login' ? 'Criar agora' : 'Entrar'}
                </button>
              </p>
            )}
          </div>
        </form>
      )}
    </div>
  )
}
