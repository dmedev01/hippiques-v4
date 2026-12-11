'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { XKey } from '@/lib/i18n-extra'
import type { LegalSlug } from '@/lib/legal-slugs'
import { useStore } from './store'

export function LegalPage({ slug }: { slug: LegalSlug }) {
  const { tx, tenant, fmt } = useStore()
  const key = slug === 'responsible' ? 'rg' : slug
  const vars = { age: tenant.minAge, name: tenant.name, j: tenant.jurisdiction, help: tenant.helpline, min: fmt(tenant.stake.min), max: fmt(tenant.stake.max), step: fmt(tenant.stake.step) }
  return (
    <article className="mx-auto max-w-2xl">
      <Link href="/" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        {tx('lg.back')}
      </Link>
      <h1 className="text-balance text-2xl font-bold md:text-3xl">{tx(`lg.${key}.t` as XKey)}</h1>
      <p className="mt-4 text-pretty leading-relaxed">{tx(`lg.${key}.b` as XKey, vars)}</p>
      <p className="mt-6 rounded-lg bg-warning/15 p-3 text-sm font-semibold text-warning">{tx('lg.template')}</p>
    </article>
  )
}
