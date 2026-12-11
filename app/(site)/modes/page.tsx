import type { Metadata } from 'next'
import { ModesDemo } from '@/components/app/modes-demo'

export const metadata: Metadata = { title: 'Integration modes' }

export default function Page() {
  return <ModesDemo />
}
