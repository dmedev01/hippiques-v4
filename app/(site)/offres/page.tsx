import type { Metadata } from 'next'
import { PromosPage } from '@/components/app/pages'

export const metadata: Metadata = { title: 'Offers & prize pools' }

export default function Page() {
  return <PromosPage />
}
