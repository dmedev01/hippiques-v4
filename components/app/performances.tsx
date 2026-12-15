'use client'

import { cn } from '@/lib/utils'
import type { Race } from '@/lib/mock'
import { RunnerList } from './race-tabs'
import { FormChips, RunnerFacts } from './runner-sheet'
import { useStore } from './store'
import { Silk } from './ui'

/**
 * Performances tab. From lg: master-detail, the runner list stays visible beside the selected runner's profile.
 * Below lg: the inline accordion list, opened on the runner chosen from the Partants tab.
 */
export function PerformanceBoard({ race, focus, onFocus }: { race: Race; focus: number | null; onFocus: (n: number) => void }) {
  const { tx } = useStore()
  const selected = race.runners.find((r) => r.n === focus) ?? race.runners.find((r) => !r.nonRunner) ?? race.runners[0]
  return (
    <>
      <div className="lg:hidden">
        <RunnerList race={race} detailed focus={focus} />
      </div>
      <div className="hidden items-start gap-6 lg:grid lg:grid-cols-[minmax(18rem,22rem)_minmax(0,1fr)]">
        <ul aria-label={tx('perf.list')} className="flex flex-col gap-1 rounded-xl border border-border bg-card p-1">
          {race.runners.map((r) => {
            const active = r.n === selected.n
            return (
              <li key={r.n}>
                <button
                  type="button"
                  onClick={() => onFocus(r.n)}
                  aria-current={active ? 'true' : undefined}
                  className={cn('flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-start', active ? 'bg-primary/10 ring-1 ring-primary' : 'hover:bg-muted', r.nonRunner && 'opacity-60')}
                >
                  <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-md text-sm font-bold tabular-nums', r.nonRunner ? 'bg-muted text-muted-foreground line-through' : 'bg-primary text-primary-foreground')}>{r.n}</span>
                  <Silk runner={r} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{r.name}</span>
                    <FormChips form={r.form} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        <section aria-label={selected.name} className="sticky top-20 rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-4 border-b border-border pb-4">
            <Silk runner={selected} size={64} />
            <div className="min-w-0">
              <h3 className="truncate text-xl font-bold">
                <span className="me-2 tabular-nums text-primary">{selected.n}</span>
                {selected.name}
              </h3>
              <div className="mt-1">
                <FormChips form={selected.form} />
              </div>
            </div>
          </div>
          <RunnerFacts runner={selected} />
        </section>
      </div>
    </>
  )
}
