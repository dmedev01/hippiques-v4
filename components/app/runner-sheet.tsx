'use client'

import { Info, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { Race, Runner } from '@/lib/mock'
import { useStore } from './store'
import { Silk } from './ui'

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

function Sheet({ runner, race, onClose }: { runner: Runner; race: Race; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t, tx } = useStore()
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  const rate = runner.runs ? Math.round((runner.wins / runner.runs) * 100) : 0
  const runs = runner.form.match(/(\d+)([a-z])/g) ?? []
  return (
    <dialog
      ref={ref}
      aria-labelledby="runner-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="sheet fixed inset-x-0 bottom-0 m-0 mx-auto max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-border bg-card p-0 text-card-foreground md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:rounded-3xl"
    >
      <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-card p-4">
        <Silk runner={runner} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">
            {tx('det.number')} {runner.n} · {race.name}
          </p>
          <h2 id="runner-title" className="truncate text-xl font-bold">
            {runner.name}
          </h2>
          {runner.nonRunner && <p className="text-sm font-semibold text-destructive">{t('race.nonRunner')}</p>}
        </div>
        <button type="button" onClick={() => ref.current?.close()} aria-label={tx('det.close')} className="flex size-11 shrink-0 items-center justify-center rounded-lg hover:bg-muted">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="flex flex-col gap-5 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <section aria-labelledby="det-id">
          <h3 id="det-id" className="mb-1 font-bold">{tx('det.identity')}</h3>
          <dl>
            <Field label={t('race.age')} value={tx('run.years', { n: runner.age })} />
            <Field label={tx('run.weight')} value={tx('run.kg', { n: runner.weight })} />
            <Field label={tx('det.sexBreed')} />
            <Field label={tx('det.owner')} />
          </dl>
        </section>
        <section aria-labelledby="det-people">
          <h3 id="det-people" className="mb-1 font-bold">{tx('det.people')}</h3>
          <dl>
            <Field label={tx('run.jockey')} value={runner.jockey} />
            <Field label={tx('run.trainer')} value={runner.trainer} />
          </dl>
        </section>
        <section aria-labelledby="det-form">
          <h3 id="det-form" className="mb-2 font-bold">{tx('det.formTitle')}</h3>
          <FormChips form={runner.form} />
          <ul className="mt-2 flex flex-col text-sm text-muted-foreground">
            {runs.map((r, i) => (
              <li key={i} className="flex justify-between border-b border-border py-1.5 last:border-b-0">
                <span>{tx('det.pos', { p: r.slice(0, -1) })}</span>
                <span>{r.endsWith('a') ? tx('det.trot') : tx('det.flat')}</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="det-rec">
          <h3 id="det-rec" className="mb-1 font-bold">{tx('det.recordTitle')}</h3>
          <dl>
            <Field label={tx('run.record')} value={tx('run.wins', { w: runner.wins, r: runner.runs })} />
            <Field label={tx('det.winRate')} value={`${rate}%`} />
            <Field label={tx('det.earnings')} />
            <Field label={tx('det.runsHist')} />
          </dl>
        </section>
        <p className="text-sm text-muted-foreground">{tx('det.naNote')}</p>
      </div>
    </dialog>
  )
}

/** Opens a bottom sheet (mobile) or centred dialog (desktop) with the runner's data; the race context underneath is untouched. */
export function RunnerInfoButton({ runner, race, className }: { runner: Runner; race: Race; className?: string }) {
  const [open, setOpen] = useState(false)
  const { tx } = useStore()
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setOpen(true)
        }}
        aria-label={tx('det.open', { name: runner.name })}
        className={cn('flex size-11 shrink-0 items-center justify-center rounded-lg text-primary hover:bg-muted', className)}
      >
        <Info className="size-5" aria-hidden />
      </button>
      {open && <Sheet runner={runner} race={race} onClose={() => setOpen(false)} />}
    </>
  )
}
