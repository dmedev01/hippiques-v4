import type { Metadata } from 'next'
import { AppProvider } from '@/components/app/store'
import { EmbedShell } from '@/components/app/shell'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider initialMode="C">
      <EmbedShell>{children}</EmbedShell>
    </AppProvider>
  )
}
