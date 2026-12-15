'use client'

import { ChevronDown, ChevronRight } from 'lucide-react'
import { Collapse } from './disclosure'
import { cn } from '@/lib/utils'
import type { Race, Runner } from '@/lib/mock'
import { useStore } from './store'

export function FormChips({ form }: { form: string }) {
  const parts = form.match(/\d+[a-z]/g) ?? []
  return (
    <span className="flex gap-1" aria-label={form}>
      {parts.map((p, i) => (
        <span key={i} className={cn('inline-flex h-6 min-w-7 items-center justify-center rounded px-1 text-xs font-bold tabular-nums', p.startsWith('1') ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground')}>
          {p}
        </span>
      ))}
    </span>
  )
}

function Field({ label, value }: { label: string; value?: string | number }) {
  const { tx } = useStore()
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-b-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn('text-end font-semibold tabular-nums', value === undefined && 'font-normal text-muted-foreground')}>{value ?? tx('det.na')}</dd>
    </div>
  )
}

/** All known facts about a runner. Shared by the inline accordion and the desktop master-detail profile. */
export function RunnerFacts({ runner }: { runner: Runner }) {
  const { t, tx } = useStore()
  const rate = runner.runs ? Math.round((runner.wins / runner.runs) * 100) : 0
  const runs = runner.form.match(/(\d+)([a-z])/g) ?? []
  return (
    <div className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      <section aria-label={tx('det.identity')}>
        <dl>
          <Field label={t('race.age')} value={tx('run.years', { n: runner.age })} />
          <Field label={tx('run.weight')} value={tx('run.kg', { n: runner.weight })} />
          {runner.draw !== undefined && <Field label={tx('run.draw')} value={runner.draw} />}
          <Field label={tx('run.jockey')} value={runner.jockey} />
          <Field label={tx('run.trainer')} value={runner.trainer} />
          {runner.sex && <Field label={tx('det.sex')} value={tx(`sex.${runner.sex}` as 'sex.male')} />}
          {runner.blinkers && <Field label={tx('det.blinkers')} value={tx(`blk.${runner.blinkers}` as 'blk.yes')} />}
          <Field label={tx('det.owner')} />
        </dl>
      </section>
      <section aria-label={tx('det.recordTitle')}>
        <dl>
          <Field label={tx('run.record')} value={tx('run.wins', { w: runner.wins, r: runner.runs })} />
          <Field label={tx('det.winRate')} value={`${rate}%`} />
          <Field label={tx('det.earnings')} />
        </dl>
      </section>
      <section aria-label={tx('det.formTitle')} className="sm:col-span-2">
        <h4 className="mb-1 text-sm font-semibold">{tx('perf.history')}</h4>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
          {runs.map((r, i) => (
            <li key={i}>
              {tx('det.pos', { p: r.slice(0, -1) })} · {r.endsWith('a') ? tx('det.trot') : tx('det.flat')}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">{tx('perf.historyNote')}</p>
      </section>
    </div>
  )
}

/** Inline runner detail panel. The parent row owns `open`; the panel pushes the following rows down instead of overlaying them. */
export function RunnerDetails({ runner, open, id, onOpenPerf }: { runner: Runner; open: boolean; id: string; onOpenPerf?: (n: number) => void }) {
  const { tx } = useStore()
  return (
    <Collapse open={open} id={id}>
      <div className="border-t border-border px-1 pt-3">
        <RunnerFacts runner={runner} />
        {onOpenPerf && (
          <button type="button" onClick={() => onOpenPerf(runner.n)} className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline">
            {tx('perf.open')}
            <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
          </button>
        )}
      </div>
    </Collapse>
  )
}

/** Toggle for the inline detail panel; keeps the 44px touch target. */
export function RunnerInfoToggle({ runner, open, onToggle, id, className }: { runner: Runner; open: boolean; onToggle: () => void; id: string; className?: string }) {
  const { tx } = useStore()
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={id}
      aria-label={tx('det.open', { name: runner.name })}
      className={cn('flex size-11 shrink-0 items-center justify-center rounded-lg text-primary hover:bg-muted', className)}
    >
      <ChevronDown className={cn('size-5 transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
    </button>
  )
}
