import { notFound } from 'next/navigation'
import { RaceView } from '@/components/app/race-view'
import { RACES, getRace } from '@/lib/mock'

export function generateStaticParams() {
  return RACES.map((r) => ({ id: r.id }))
}

export default async function EmbedRace({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const race = getRace(id)
  if (!race) notFound()
  return <RaceView race={race} />
}
