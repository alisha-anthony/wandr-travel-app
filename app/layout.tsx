import type { Metadata } from 'next'

import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { Poppins } from 'next/font/google'

// Initialize Poppins font
const poppins = Poppins({ subsets: ['latin'], weight: ["400","600","700","800"] })

export const metadata: Metadata = {
  title: 'Wandr - AI Travel Companion',
  description: 'Plan trips, match with travelers, and create memories with AI-powered suggestions',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${poppins.className} antialiased`} style={{ backgroundColor: '#FFF5F0' }}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
