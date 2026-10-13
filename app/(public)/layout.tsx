import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { ToastProvider } from '@/components/ui/Toast'
import { SpotlightTracker } from '@/components/motion/SpotlightTracker'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <SpotlightTracker />
      <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </ToastProvider>
  )
}
