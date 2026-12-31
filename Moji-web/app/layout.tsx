import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { FiCommand, FiDownload, FiGrid } from 'react-icons/fi'
import { Footer } from '@/components/footer'
import { MotionRoot } from '@/components/motion-root'
import { ThemeButton } from '@/components/theme-button'
import './globals.css'

const inter = localFont({ src: './Inter.woff2', weight: '100 900', display: 'swap', variable: '--inter' })

const description =
  'Escribe dos puntos y una palabra para encontrar tu emoji en español o en inglés. Pruébalo aquí, sin instalar nada.'

export const metadata: Metadata = {
  title: { default: 'Moji — De :risa a 😂', template: '%s — Moji' },
  description,
  openGraph: { title: 'Moji — De :risa a 😂', description, type: 'website', locale: 'es_ES', siteName: 'Moji' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#121215' }

// Antes de pintar, para que no parpadee el tema oscuro.
const theme = `try{if(localStorage.getItem('moji-theme')==='light')document.documentElement.dataset.theme='light'}catch{}`

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" data-theme="dark" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body>
        <MotionRoot>
        <header className="top">
          <Link className="brand" href="/" prefetch={false} aria-label="Moji, inicio">
            <img src="/icon.svg" width={40} height={40} alt="" />
            Moji
          </Link>
          <span className="sound">/mo-ji/</span>
          <nav aria-label="Principal">
            <a href="/#como"><FiCommand aria-hidden />Cómo funciona</a>
            <a href="/#panel"><FiGrid aria-hidden />Explorar</a>
            <a href="/#instalar"><FiDownload aria-hidden />Instalar</a>
          </nav>
          <ThemeButton />
        </header>
        {children}
        <Footer />
        </MotionRoot>
      </body>
    </html>
  )
}
