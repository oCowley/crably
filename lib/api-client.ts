'use client'

import { auth } from './firebase'

/**
 * fetch para as rotas de API que exigem login: anexa o ID token do Firebase
 * (`Authorization: Bearer`). O servidor identifica o usuário por ele, nunca pelo corpo.
 */
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const token = await auth.currentUser?.getIdToken()
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  return fetch(input, { ...init, headers })
}
