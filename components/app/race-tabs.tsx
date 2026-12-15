'use client'

import { cn } from '@/lib/utils'
import type { Race, Runner } from '@/lib/mock'
import { useStore } from './store'
import { Silk, StateBlock } from './ui'
import { formatRaceTime } from '@/lib/format'
import { Fragment, useEffect, useState } from 'react'
import { FormChips, RunnerDetails, RunnerInfoToggle } from './runner-sheet'

function Num({ n, nr }: { n: number; nr?: boolean }) {
  return (
    <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-md text-sm font-bold tabular-nums', nr ? 'bg-muted text-muted-foreground line-through' : 'bg-primary text-primary-foreground')}>{n}</span>
  )
}

/** Mobile: one card per runner. From md: a table. Both show casaque, number, name and last results. */
export function RunnerList({ race, detailed, focus, onOpenPerf }: { race: Race; detailed?: boolean; focus?: number | null; onOpenPerf?: (n: number) => void }) {
  const { tx } = useStore()
  const [opened, setOpened] = useState<number | null>(focus ?? null)
  useEffect(() => {
    if (focus == null) return
    setOpened(focus)
    const rows = [`rd-m-${focus}`, `rd-d-${focus}`].map((i) => document.getElementById(i)?.closest('li,tr') as HTMLElement | null)
    const row = rows.find((el) => el && el.getClientRects().length > 0)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row?.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
  }, [focus])
  const toggle = (n: number) => setOpened((o) => (o === n ? null : n))
  const row = (r: Runner) => (
    <>
      <Num n={r.n} nr={r.nonRunner} />
      <Silk runner={r} size={42} />
    </>
  )
  return (
    <div>
      <ul className="flex flex-col gap-2 md:hidden">
        {race.runners.map((r) => (
          <li key={r.n} className={cn('rounded-xl border border-border bg-card p-3', r.nonRunner && 'opacity-60')}>
            <div className="flex items-center gap-3">
              {row(r)}
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{r.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {r.jockey} · {r.trainer}
                </p>
              </div>
              {r.nonRunner && <span className="rounded-full bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive">{tx('run.nr')}</span>}
              <RunnerInfoToggle runner={r} open={opened === r.n} onToggle={() => toggle(r.n)} id={`rd-m-${r.n}`} />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <FormChips form={r.form} />
              <span className="text-muted-foreground">
                {tx('run.years', { n: r.age })} · {tx('run.kg', { n: r.weight })}
              </span>
            </div>
            {detailed && <p className="mt-2 text-sm text-muted-foreground">{tx('run.wins', { w: r.wins, r: r.runs })}</p>}
            <RunnerDetails runner={r} open={opened === r.n} id={`rd-m-${r.n}`} onOpenPerf={onOpenPerf} />
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <table className="w-full text-sm">
          <thead className="bg-muted text-start text-muted-foreground">
            <tr>
              <th scope="col" className="p-3 text-start font-semibold">N°</th>
              <th scope="col" className="p-3 text-start font-semibold"><span className="sr-only">Casaque</span></th>
              <th scope="col" className="p-3 text-start font-semibold">{tx('tab.runners')}</th>
              <th scope="col" className="p-3 text-start font-semibold">{tx('run.jockey')} / {tx('run.trainer')}</th>
              <th scope="col" className="p-3 text-start font-semibold">{tx('run.age')}</th>
              <th scope="col" className="p-3 text-start font-semibold">{tx('run.weight')}</th>
              <th scope="col" className="p-3 text-start font-semibold">{tx('run.form')}</th>
              {detailed && <th scope="col" className="p-3 text-start font-semibold">{tx('run.record')}</th>}
              <th scope="col" className="p-3"><span className="sr-only">{tx('det.title')}</span></th>
            </tr>
          </thead>
          <tbody>
            {race.runners.map((r) => (
              <Fragment key={r.n}>
              <tr className={cn('border-t border-border', r.nonRunner && 'opacity-60')}>
                <td className="p-3"><Num n={r.n} nr={r.nonRunner} /></td>
                <td className="p-3"><Silk runner={r} size={42} /></td>
                <th scope="row" className="p-3 text-start font-bold">
                  {r.name} {r.nonRunner && <span className="ms-1 text-xs font-semibold text-destructive">{tx('run.nr')}</span>}
                </th>
                <td className="p-3">
                  <span className="block">{r.jockey}</span>
                  <span className="block text-muted-foreground">{r.trainer}</span>
                </td>
                <td className="p-3 tabular-nums">{tx('run.years', { n: r.age })}</td>
                <td className="p-3 tabular-nums">{tx('run.kg', { n: r.weight })}</td>
                <td className="p-3"><FormChips form={r.form} /></td>
                {detailed && <td className="p-3 text-muted-foreground">{tx('run.wins', { w: r.wins, r: r.runs })}</td>}
                <td className="p-3"><RunnerInfoToggle runner={r} open={opened === r.n} onToggle={() => toggle(r.n)} id={`rd-d-${r.n}`} /></td>
              </tr>
              <tr>
                <td colSpan={detailed ? 9 : 8} className="p-0 px-3">
                  <RunnerDetails runner={r} open={opened === r.n} id={`rd-d-${r.n}`} onOpenPerf={onOpenPerf} />
                </td>
              </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TipsPanel({ race }: { race: Race }) {
  const { t, tx } = useStore()
  const name = (n: number) => race.runners.find((r) => r.n === n)
  const group = (label: string, nums: number[]) => (
    <div>
      <h3 className="mb-2 font-bold">{label}</h3>
      <ul className="flex flex-col gap-2">
        {nums.map((n) => {
          const r = name(n)!
          return (
            <li key={n} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
              <Num n={n} />
              <Silk runner={r} size={40} />
              <span className="font-semibold">{r.name}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-bold">{tx('tips.title')}</h2>
      <p className="max-w-prose text-muted-foreground">{race.tip.note}</p>
      <p className="text-sm font-semibold">
        {t('pred.confidence')}: {t(`pred.${race.tip.confidence}` as 'pred.low')}
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {group(tx('tips.base'), race.tip.base)}
        {group(tx('tips.outsiders'), race.tip.outsiders)}
      </div>
      <p className="text-sm text-muted-foreground">{tx('tips.disclaimer')}</p>
    </div>
  )
}

export function ArrivalPanel({ race, status }: { race: Race; status: string }) {
  const { t, tx, locale } = useStore()
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const gapLabel = (g: number) => (g <= 0.1 ? tx('arr.head') : g <= 0.25 ? tx('arr.neck') : `+ ${nf.format(g)} ${tx('arr.len')}`)
  if (status === 'cancelled') return <StateBlock kind="suspended" title={t('status.cancelled')} text={tx('arr.noneCancelled')} />
  if (!race.arrival) return <StateBlock kind="empty" title={t('race.arrival')} text={tx('arr.none')} />
  return (
    <ol className="flex flex-col gap-2" aria-label={t('race.arrival')}>
      {race.arrival.map((n, i) => {
        const r = race.runners.find((x) => x.n === n)!
        const res = race.result?.[i]
        return (
          <li key={n} className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3">
            <span className="w-5 text-center text-lg font-extrabold text-gold">{i + 1}</span>
            <Num n={n} />
            <Silk runner={r} size={42} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{r.name}</span>
              <span className="block truncate text-sm text-muted-foreground">{r.jockey}</span>
              {r.draw !== undefined && <span className="block text-xs text-muted-foreground">{tx('arr.draw', { n: r.draw })}</span>}
            </span>
            {res && (
              <span className="shrink-0 text-end">
                <span className="block font-bold tabular-nums">
                  <span className="sr-only">{tx('arr.time')}: </span>
                  {formatRaceTime(res.time)}
                </span>
                {i > 0 && (
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    <span className="sr-only">{tx('arr.gap')}: </span>
                    {gapLabel(res.gap)}
                  </span>
                )}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
