import type { Metadata } from 'next'
import { PredictionsPage } from '@/components/app/pages'

export const metadata: Metadata = { title: 'Predictions' }

export default function Page() {
  return <PredictionsPage />
}
