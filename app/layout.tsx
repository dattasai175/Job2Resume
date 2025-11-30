import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { MagneticCursor } from '@/components/magnetic-cursor'
import { ParticleBackground } from '@/components/particle-background'
import { ToastContainer } from '@/components/toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'Job2Resume - AI-Powered Resume Generator',
  description: 'Paste any job posting URL → instantly get 5 perfectly tailored resumes + a custom cover letter',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Paste any job posting URL → instantly get 5 perfectly tailored resumes + a custom cover letter" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <div className="fixed inset-0 grain pointer-events-none z-50" />
        <ParticleBackground />
        <MagneticCursor />
        <ToastContainer />
        {children}
      </body>
    </html>
  )
}

