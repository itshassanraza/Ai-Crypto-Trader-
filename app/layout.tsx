import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import './globals.css'

const _geist = Geist({ subsets: ['latin'] })
const _geistMono = Geist_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Crypto Trading Dashboard - AI-Powered Autonomous Trading',
  description: 'Real-time cryptocurrency trading dashboard with autonomous AI analysis, portfolio tracking, and trade history. Trade BTC, ETH, XRP, and SOL with AI-driven decisions.',
  generator: 'v0.app',
  keywords: ['trading', 'crypto', 'bitcoin', 'ethereum', 'ai', 'autonomous', 'dashboard'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
