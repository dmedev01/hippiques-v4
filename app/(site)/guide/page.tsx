import type { Metadata } from 'next'
import { GuidePage } from '@/components/app/pages'

export const metadata: Metadata = { title: 'How to play' }

export default function Page() {
  return <GuidePage />
}
