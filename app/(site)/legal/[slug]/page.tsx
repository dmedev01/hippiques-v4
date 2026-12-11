import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/app/legal'
import { SLUGS, type LegalSlug } from '@/lib/legal-slugs'

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }))
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!SLUGS.includes(slug as LegalSlug)) notFound()
  return <LegalPage slug={slug as LegalSlug} />
}
