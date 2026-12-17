'use client'

import { cn } from '@/lib/utils'
import type { Race } from '@/lib/mock'
import { arrivalEntries } from '@/lib/arrival'
import { useStore } from './store'
import { Silk } from './ui'

/** Compact official arrival: casaque with its runner number below, in finishing order. Dead heats share the same position label. */
export function ArrivalSummary({ race, size = 34, className }: { race: Race; size?: number; className?: string }) {
  const { tx } = useStore()
  const entries = arrivalEntries(race)
  if (entries.length === 0) return null
  return (
    <ol aria-label={tx('arr.summary')} className={cn('flex flex-wrap items-end gap-x-2 gap-y-1.5', className)}>
      {entries.map((e) => {
        const runner = race.runners.find((r) => r.n === e.n)
        if (!runner) return null
        return (
          <li key={e.n} className="flex w-9 flex-col items-center gap-0.5">
            <span aria-hidden className="text-[11px] font-bold leading-none tabular-nums text-gold">
              {e.rank}
              {e.tied && '='}
            </span>
            <span className="sr-only">
              {tx('arr.pos', { n: e.rank })}
              {e.tied ? `, ${tx('arr.deadHeat')}` : ''}:
            </span>
            <Silk runner={runner} size={size} />
            <span className="flex h-5 min-w-6 items-center justify-center rounded bg-primary px-1 text-xs font-bold leading-none tabular-nums text-primary-foreground">{e.n}</span>
          </li>
        )
      })}
    </ol>
  )
}

export function DeadHeatBadge() {
  const { tx } = useStore()
  return <span className="inline-flex items-center rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-accent-foreground">{tx('arr.deadHeat')}</span>
}
