import { AppProvider } from '@/components/app/store'
import { SiteShell } from '@/components/app/shell'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <SiteShell>{children}</SiteShell>
    </AppProvider>
  )
}
