import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import AdminPreview from './AdminPreview'

export const metadata = { title: 'Design System v3: admin', robots: { index: false, follow: false } }

/** Pré-visualização do shell admin e dos componentes da operação com dados de exemplo (sem auth). */
export default function DsAdminPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <Suspense>
      <AdminPreview />
    </Suspense>
  )
}
