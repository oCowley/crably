import { NextRequest } from 'next/server'
import { vi } from 'vitest'
import { FakeFirestore } from './fake-firestore'

/** Banco único por arquivo de teste. `vi.mock('@/lib/firebase-admin', firebaseAdminMock)`. */
export const db = new FakeFirestore()

/** O token de teste é o próprio uid. */
export const firebaseAdminMock = () => ({
  adminDb: () => db,
  adminAuth: () => ({
    verifyIdToken: async (token: string) => {
      if (token === 'expirado') throw new Error('expired')
      return { uid: token, email: `${token}@exemplo.com` }
    },
  }),
})

export function post(url: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(`http://localhost${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
}

export const as = (uid: string, ip = '203.0.113.1') => ({ authorization: `Bearer ${uid}`, 'x-forwarded-for': ip })

export interface HttpCall {
  method: string
  url: string
  body: Record<string, unknown>
}

/**
 * Substitui só a rede: a primeira rota cujo padrão casa com "MÉTODO url" responde.
 * Chamada sem rota falha o teste em vez de sair para a internet.
 */
export function stubHttp(routes: [RegExp, (call: HttpCall) => { status?: number; json: unknown }][]) {
  const calls: HttpCall[] = []
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const call: HttpCall = { method: init.method ?? 'GET', url: String(url), body: init.body ? JSON.parse(String(init.body)) : {} }
    calls.push(call)
    const route = routes.find(([pattern]) => pattern.test(`${call.method} ${call.url}`))
    if (!route) throw new Error(`Chamada de rede inesperada: ${call.method} ${call.url}`)
    const { status = 200, json } = route[1](call)
    return new Response(JSON.stringify(json), { status })
  })
  return calls
}

/** E-mails enviados (chamadas ao Resend). */
export const emailsIn = (calls: HttpCall[]) =>
  calls.filter((c) => c.url.startsWith('https://api.resend.com/')).map((c) => c.body as { to: string; subject: string; html: string; text: string; reply_to?: string })
