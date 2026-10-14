'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthForm from '@/components/auth/AuthForm'

const subscribe = () => () => {}

/* Lido no cliente via window.location para evitar o boundary de Suspense do useSearchParams. */
function useInitialMode(): 'login' | 'register' | null {
  return useSyncExternalStore(
    subscribe,
    () => (new URLSearchParams(window.location.search).get('mode') === 'register' ? 'register' : 'login'),
    () => null
  )
}

export default function LoginPage() {
  const router = useRouter()
  const initialMode = useInitialMode()

  function handleSuccess({ isStaff }: { isStaff: boolean }) {
    if (isStaff) {
      router.push('/admin')
      return
    }
    const redirect = new URLSearchParams(window.location.search).get('redirect')
    router.push(redirect && redirect.startsWith('/') ? redirect : '/dashboard')
  }

  return (
    <div className="w-full max-w-md">
      <div className="bento-card p-8">
        <div className="min-h-[380px]">{initialMode && <AuthForm initialMode={initialMode} onSuccess={handleSuccess} />}</div>
      </div>

      <p className="type-small mt-6 text-center text-muted">
        Ao continuar, você concorda com os{' '}
        <Link href="/termos" className="text-secondary transition-colors hover:text-foreground">
          Termos de Serviço
        </Link>{' '}
        e a{' '}
        <Link href="/privacidade" className="text-secondary transition-colors hover:text-foreground">
          Política de Privacidade
        </Link>
        .
      </p>
    </div>
  )
}
