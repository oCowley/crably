import 'server-only'
import { NextResponse, type NextRequest } from 'next/server'
import type { DocumentData, DocumentReference } from 'firebase-admin/firestore'
import { adminAuth, adminDb } from './firebase-admin'

/** Erro com status HTTP e mensagem que pode ir para o cliente. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message)
  }
}

export interface RequestUser {
  uid: string
  email: string | null
}

/** Valida o ID token do Firebase enviado em `Authorization: Bearer <token>`. */
export async function requireUser(req: NextRequest): Promise<RequestUser> {
  const header = req.headers.get('authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) throw new HttpError(401, 'Faça login para continuar.')
  try {
    const decoded = await adminAuth().verifyIdToken(token)
    return { uid: decoded.uid, email: decoded.email ?? null }
  } catch {
    throw new HttpError(401, 'Sua sessão expirou. Entre novamente.')
  }
}

/** Usuário logado + pedido dele. 404 se o pedido não existe, 403 se é de outra pessoa. */
export async function requireOwnOrder(
  req: NextRequest,
  orderId: string
): Promise<{ user: RequestUser; ref: DocumentReference; data: DocumentData }> {
  const user = await requireUser(req)
  if (!orderId) throw new HttpError(400, 'Pedido não informado.')
  const ref = adminDb().collection('orders').doc(orderId)
  const snap = await ref.get()
  if (!snap.exists) throw new HttpError(404, 'Pedido não encontrado.')
  const data = snap.data()!
  if (data.userId !== user.uid) throw new HttpError(403, 'Você não tem acesso a este pedido.')
  return { user, ref, data }
}

/** Converte HttpError na resposta certa; qualquer outro erro vira 500 genérico (detalhe só no log). */
export function errorResponse(err: unknown, tag: string) {
  if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status })
  console.error(`[${tag}]`, err)
  return NextResponse.json({ error: 'Erro interno. Tente novamente.' }, { status: 500 })
}
