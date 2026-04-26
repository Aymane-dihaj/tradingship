import type { Metadata } from 'next'
import './globals.css'
import { QueryProvider } from '../providers/QueryProvider'

export const metadata: Metadata = {
  title: 'Tradingship',
  description: 'XAUUSD CFD Trading Dashboard',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full dark">
      <body className="h-full bg-[#0F0F0F] text-[#F0F0F0] antialiased">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  )
}
