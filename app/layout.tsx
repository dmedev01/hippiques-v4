import { Figtree, Noto_Sans_Arabic } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const latin = Figtree({ subsets: ['latin', 'latin-ext'], variable: '--font-latin', display: 'swap' })
const arabic = Noto_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic', display: 'swap' })

export const metadata: Metadata = {
  title: { default: 'Hippique V4 | Horse racing programme, results and betting', template: '%s | Hippique V4' },
  description:
    'Mobile-first, white-label horse racing interface: daily programme, runners, results and rapports, predictions and simulated betting.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfaf6' },
    { media: '(prefers-color-scheme: dark)', color: '#16201c' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${latin.variable} ${arabic.variable} bg-background`} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  )
}
