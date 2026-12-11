import type { Metadata } from 'next'
import { TicketCheck } from '@/components/app/ticket-check'

export const metadata: Metadata = { title: 'Verify a ticket' }

export default function Page() {
  return (
    <div className="mx-auto max-w-md">
      <TicketCheck id="tkp" />
    </div>
  )
}
