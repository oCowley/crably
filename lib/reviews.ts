import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, type DocumentSnapshot } from 'firebase/firestore'
import { db } from './firebase'
import { toDate } from './dates'
import type { StatusTone } from './status-styles'

/** pendente → a equipe ainda não revisou; só "aprovada" aparece na landing. */
export type ReviewStatus = 'pendente' | 'aprovada' | 'recusada'

export interface Review {
  /** Mesmo id do pedido: uma avaliação por projeto. */
  id: string
  userId: string
  authorName: string
  /** Cargo e empresa, opcional ("Diretora, Clínica Espaço Bem"). */
  authorRole: string
  authorPhoto: string | null
  productName: string
  /** Inteiro de 1 a 5. */
  rating: number
  text: string
  status: ReviewStatus
  createdAt: Date
}

export type ReviewInput = Pick<Review, 'rating' | 'text' | 'authorName' | 'authorRole' | 'authorPhoto' | 'productName'>

/* Os mesmos limites estão nas regras do Firestore (coleção reviews). */
export const REVIEW_TEXT_MIN = 20
export const REVIEW_TEXT_MAX = 400
export const REVIEW_NAME_MAX = 60
export const REVIEW_ROLE_MAX = 80

export const REVIEW_STATUS_LABELS: Record<ReviewStatus, string> = {
  pendente: 'Em análise',
  aprovada: 'Publicada',
  recusada: 'Recusada',
}

export const REVIEW_STATUS_TONE: Record<ReviewStatus, StatusTone> = {
  pendente: 'sun',
  aprovada: 'success',
  recusada: 'neutral',
}

export const RATING_LABELS = ['', 'Ruim', 'Regular', 'Bom', 'Muito bom', 'Excelente'] as const

const reviewsCol = collection(db, 'reviews')

function fromSnap(snap: DocumentSnapshot): Review {
  const d = snap.data() ?? {}
  return {
    id: snap.id,
    userId: d.userId ?? '',
    authorName: d.authorName ?? '',
    authorRole: d.authorRole ?? '',
    authorPhoto: d.authorPhoto ?? null,
    productName: d.productName ?? '',
    rating: Number(d.rating) || 0,
    text: d.text ?? '',
    status: (d.status as ReviewStatus) ?? 'pendente',
    createdAt: toDate(d.createdAt),
  }
}

const newestFirst = (a: Review, b: Review) => b.createdAt.getTime() - a.createdAt.getTime()

/** Avaliações publicadas, mais recentes primeiro. Ordena no cliente para não exigir índice composto. */
export async function fetchApprovedReviews(): Promise<Review[]> {
  const snap = await getDocs(query(reviewsCol, where('status', '==', 'aprovada')))
  return snap.docs.map(fromSnap).sort(newestFirst)
}

/** Todas as avaliações (moderação no admin). */
export async function fetchAllReviews(): Promise<Review[]> {
  const snap = await getDocs(reviewsCol)
  return snap.docs.map(fromSnap).sort(newestFirst)
}

export async function fetchReviewForOrder(orderId: string): Promise<Review | null> {
  const snap = await getDoc(doc(reviewsCol, orderId))
  return snap.exists() ? fromSnap(snap) : null
}

/** Cria a avaliação do pedido como pendente. As regras só permitem isso ao dono de um pedido entregue. */
export async function submitReview(orderId: string, userId: string, input: ReviewInput): Promise<void> {
  await setDoc(doc(reviewsCol, orderId), {
    ...input,
    orderId,
    userId,
    status: 'pendente' satisfies ReviewStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function setReviewStatus(id: string, status: ReviewStatus): Promise<void> {
  await updateDoc(doc(reviewsCol, id), { status, moderatedAt: serverTimestamp(), updatedAt: serverTimestamp() })
}

/** Média com uma casa decimal no formato brasileiro ("4,8"). */
export function formatRating(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}
