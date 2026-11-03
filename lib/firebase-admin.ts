import 'server-only'
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import { firebaseConfig } from './firebase-config'

/**
 * Firebase Admin para o servidor (rotas de API e webhook). Ignora as regras do
 * Firestore, então toda rota que o usa precisa checar quem está chamando
 * (ver lib/api-auth.ts).
 *
 * Credencial: FIREBASE_SERVICE_ACCOUNT com o JSON da conta de serviço
 * (Console Firebase > Configurações do projeto > Contas de serviço).
 * Com FIRESTORE_EMULATOR_HOST definido (testes locais), roda sem credencial.
 *
 * Inicialização preguiçosa: o build importa as rotas sem ter a variável.
 */
function adminApp(): App {
  const existing = getApps()[0]
  if (existing) return existing

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  if (!raw) {
    if (process.env.FIRESTORE_EMULATOR_HOST) return initializeApp({ projectId: firebaseConfig.projectId })
    throw new Error('FIREBASE_SERVICE_ACCOUNT não configurada')
  }

  const sa = JSON.parse(raw) as { project_id: string; client_email: string; private_key: string }
  return initializeApp({
    credential: cert({ projectId: sa.project_id, clientEmail: sa.client_email, privateKey: sa.private_key }),
    projectId: sa.project_id,
  })
}

export const adminDb = () => getFirestore(adminApp())
export const adminAuth = () => getAuth(adminApp())
