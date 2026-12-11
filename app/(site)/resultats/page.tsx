import type { Metadata } from 'next'
import { ResultsPage } from '@/components/app/pages'

export const metadata: Metadata = { title: 'Results & rapports' }

export default function Page() {
  return <ResultsPage />
}
