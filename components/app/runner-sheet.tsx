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

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-1 flex-col items-center rounded-lg bg-muted px-2 py-2 text-center">
      <dd className="text-lg font-extrabold leading-tight tabular-nums text-primary">{value}</dd>
      <dt className="text-xs text-muted-foreground">{label}</dt>
    </div>
  )
}

function Chip({ children }: { children: React.ReactNode }) {
  return <li className="rounded-full border border-border px-2.5 py-1 text-xs font-medium tabular-nums">{children}</li>
}

/** Known facts about a runner, grouped into stat tiles, identity chips and people. Fields without data are omitted. */
export function RunnerFacts({ runner }: { runner: Runner }) {
  const { t, tx } = useStore()
  const rate = runner.runs ? Math.round((runner.wins / runner.runs) * 100) : 0
  const runs = runner.form.match(/(\d+)([a-z])/g) ?? []
  return (
    <div className="flex flex-col gap-3 text-sm">
      <dl className="flex gap-2">
        <Stat label={tx('det.starts')} value={runner.runs} />
        <Stat label={tx('det.winsLabel')} value={runner.wins} />
        <Stat label={tx('det.winRate')} value={`${rate}%`} />
        {runner.earnings !== undefined && <Stat label={tx('det.earnings')} value={runner.earnings.toLocaleString()} />}
      </dl>
      <ul className="flex flex-wrap gap-1.5" aria-label={tx('det.identity')}>
        <Chip>{t('race.age')}: {tx('run.years', { n: runner.age })}</Chip>
        {runner.sex && <Chip>{tx(`sex.${runner.sex}` as 'sex.male')}</Chip>}
        <Chip>{tx('run.kg', { n: runner.weight })}</Chip>
        {runner.draw !== undefined && <Chip>{tx('run.draw')} {runner.draw}</Chip>}
        {runner.blinkers && runner.blinkers !== 'none' && <Chip>{tx('det.blinkers')}: {tx(`blk.${runner.blinkers}` as 'blk.yes')}</Chip>}
      </ul>
      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">{tx('run.jockey')}</span> {runner.jockey}
        <span aria-hidden> · </span>
        <span className="font-semibold text-foreground">{tx('run.trainer')}</span> {runner.trainer}
        {runner.owner && (
          <>
            <span aria-hidden> · </span>
            <span className="font-semibold text-foreground">{tx('det.owner')}</span> {runner.owner}
          </>
        )}
      </p>
      <section aria-label={tx('det.formTitle')}>
        <h4 className="mb-1.5 font-semibold">{tx('perf.history')}</h4>
        <ul className="flex flex-wrap gap-1.5">
          {runs.map((r, i) => (
            <li key={i} className={cn('rounded px-2 py-1 text-xs tabular-nums', r.startsWith('1') ? 'bg-accent font-semibold text-accent-foreground' : 'bg-muted text-muted-foreground')}>
              {tx('det.pos', { p: r.slice(0, -1) })} · {r.endsWith('a') ? tx('det.trot') : tx('det.flat')}
            </li>
          ))}
        </ul>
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
