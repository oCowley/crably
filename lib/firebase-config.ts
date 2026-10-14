/**
 * Config pública do Firebase (chaves web são públicas por design; o acesso é
 * controlado pelas rules). Uma única fonte para o client SDK, o app secundário
 * do admin e o leitor server-side (firestore/lite).
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? 'AIzaSyB7kKFnClE3A1qwZ0rcZXLtrp5-SaFrk6k',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'cowly-b997b.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'cowly-b997b',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'cowly-b997b.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '916420581401',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? '1:916420581401:web:a36df2886ed909f484f288',
}
