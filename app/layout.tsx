import type { Metadata } from 'next'
import { Geist, Fira_Code, Space_Grotesk } from 'next/font/google'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import './globals.css'

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const firaCode = Fira_Code({
  variable: '--font-fira-code',
  subsets: ['latin'],
  weight: ['400', '500'],
})

const spaceGrotesk = Space_Grotesk({
  variable: '--font-space-grotesk',
  subsets: ['latin'],
  weight: ['500', '700'],
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.crably.com.br'),
  title: {
    default: 'Crably | Sites profissionais com preço fixo',
    template: '%s | Crably',
  },
  description:
    'Modelos de site prontos para empresas B2B: preço fixo, 15% de desconto na primeira compra e entrega em até 14 dias úteis. Escolha, contrate e acompanhe cada etapa pelo painel.',
  icons: {
    icon: '/images/icone-crably.png',
    apple: '/images/icone-crably.png',
  },
  openGraph: {
    title: 'Crably | Sites profissionais com preço fixo',
    description:
      'Modelos de site com preço fixo e entrega em até 14 dias úteis.',
    type: 'website',
    images: [{ url: '/images/og-image.png', width: 1200, height: 630, alt: 'Crably: sites profissionais com preço fixo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Crably | Sites profissionais com preço fixo',
    description: 'Modelos de site com preço fixo e entrega em até 14 dias úteis.',
    images: ['/images/og-image.png'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${geist.variable} ${firaCode.variable} ${spaceGrotesk.variable} h-full`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='light'?false:t==='system'?window.matchMedia('(prefers-color-scheme:dark)').matches:true;if(d)document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}})()` }} />
      </head>
      <body className="min-h-full flex flex-col antialiased">
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
