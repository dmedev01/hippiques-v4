'use client'

import { cn } from '@/lib/utils'
import type { Race, Runner } from '@/lib/mock'
import { useStore } from './store'
import { Silk, StateBlock } from './ui'

function FormChips({ form }: { form: string }) {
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

function Num({ n, nr }: { n: number; nr?: boolean }) {
  return (
    <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-md text-sm font-bold tabular-nums', nr ? 'bg-muted text-muted-foreground line-through' : 'bg-primary text-primary-foreground')}>{n}</span>
  )
}

/** Mobile: one card per runner. From md: a table. Both show casaque, number, name and last results. */
export function RunnerList({ race, detailed }: { race: Race; detailed?: boolean }) {
  const { tx } = useStore()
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
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <FormChips form={r.form} />
              <span className="text-muted-foreground">
                {tx('run.years', { n: r.age })} · {tx('run.kg', { n: r.weight })}
              </span>
            </div>
            {detailed && <p className="mt-2 text-sm text-muted-foreground">{tx('run.wins', { w: r.wins, r: r.runs })}</p>}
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
            </tr>
          </thead>
          <tbody>
            {race.runners.map((r) => (
              <tr key={r.n} className={cn('border-t border-border', r.nonRunner && 'opacity-60')}>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{tx('run.legend')}</p>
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
  const { t, tx } = useStore()
  if (status === 'cancelled') return <StateBlock kind="suspended" title={t('status.cancelled')} text={tx('arr.noneCancelled')} />
  if (!race.arrival) return <StateBlock kind="empty" title={t('race.arrival')} text={tx('arr.none')} />
  return (
    <ol className="flex flex-col gap-2" aria-label={t('race.arrival')}>
      {race.arrival.map((n, i) => {
        const r = race.runners.find((x) => x.n === n)!
        return (
          <li key={n} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
            <span className="w-6 text-center text-lg font-extrabold text-gold">{i + 1}</span>
            <Num n={n} />
            <Silk runner={r} size={42} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{r.name}</span>
              <span className="block truncate text-sm text-muted-foreground">{r.jockey}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
