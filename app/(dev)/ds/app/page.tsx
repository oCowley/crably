import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import AppPreview from './AppPreview'

export const metadata = { title: 'Design System v3: app', robots: { index: false, follow: false } }

/** Pré-visualização do shell logado e dos componentes da área do cliente com dados de exemplo (sem auth). */
export default function DsAppPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <Suspense>
      <AppPreview />
    </Suspense>
  )
}
