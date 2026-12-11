import type { Metadata } from 'next'
import { AccountPage } from '@/components/app/pages'

export const metadata: Metadata = { title: 'My account' }

export default function Page() {
  return <AccountPage />
}
