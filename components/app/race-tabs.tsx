'use client'

import { cn } from '@/lib/utils'
import type { Race, Runner } from '@/lib/mock'
import { useStore } from './store'
import { Silk, StateBlock } from './ui'
import { ExternalLink, Heart } from 'lucide-react'
import { Disclosure } from './disclosure'
import type { TipSource } from '@/lib/mock'
import { formatRaceTime } from '@/lib/format'
import { Fragment, useEffect, useState } from 'react'
import { arrivalEntries } from '@/lib/arrival'
import { DeadHeatBadge } from './arrival-summary'
import { FormChips, RunnerDetails, RunnerInfoToggle } from './runner-sheet'

function Num({ n, nr, compact }: { n: number; nr?: boolean; compact?: boolean }) {
  return (
    <span className={cn('flex shrink-0 items-center justify-center rounded-md font-bold tabular-nums', compact ? 'h-6 min-w-8 px-1 text-xs' : 'size-9 text-sm', nr ? 'bg-muted text-muted-foreground line-through' : 'bg-primary text-primary-foreground')}>{n}</span>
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
  const stack = (r: Runner) => (
    <div className="flex w-10 shrink-0 flex-col items-center gap-1">
      <Num n={r.n} nr={r.nonRunner} compact />
      <Silk runner={r} size={36} />
    </div>
  )
  return (
    <div>
      <ul className="flex flex-col gap-2 md:hidden">
        {race.runners.map((r) => (
          <li key={r.n} className={cn('rounded-xl border border-border bg-card p-2.5', r.nonRunner && 'opacity-60')}>
            <div className="flex items-center gap-2.5">
              {stack(r)}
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

function SourceLine({ source }: { source: TipSource }) {
  const { tx } = useStore()
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold">{tx(`tips.kind.${source.kind}` as 'tips.kind.operator')}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {source.logo && <img src={source.logo} alt="" height={16} className="h-4 w-auto" />}
      <span className="font-semibold">{source.name}</span>
      {source.updatedAt && <span className="text-muted-foreground">· {tx('ana.updated', { time: source.updatedAt })}</span>}
      {source.url && (
        <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
          {tx('tips.original')}
          <ExternalLink className="size-3.5" aria-hidden />
        </a>
      )}
    </p>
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
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="text-lg font-bold">{tx('tips.title')}</h2>
        {race.tip.updatedAt && <p className="text-sm text-muted-foreground">{tx('ana.updated', { time: race.tip.updatedAt })}</p>}
      </div>
      {race.tip.source && <SourceLine source={race.tip.source} />}
      <p className="max-w-prose text-muted-foreground">{race.tip.note}</p>
      <p className="text-sm font-semibold">
        {t('pred.confidence')}: {t(`pred.${race.tip.confidence}` as 'pred.low')}
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {group(tx('tips.base'), race.tip.base)}
        {group(tx('tips.outsiders'), race.tip.outsiders)}
      </div>
      {race.tip.others && race.tip.others.length > 0 && (
        <Disclosure title={`${tx('tips.others')} (${race.tip.others.length})`}>
          <div className="flex flex-col gap-4 text-foreground">
            {race.tip.others.map((o, i) => (
              <div key={i} className="flex flex-col gap-2">
                <SourceLine source={o} />
                {o.note && <p className="text-muted-foreground">{o.note}</p>}
                <p>
                  <span className="font-semibold">{tx('tips.base')}:</span> {o.base.join(' · ')}
                </p>
                <p>
                  <span className="font-semibold">{tx('tips.outsiders')}:</span> {o.outsiders.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </Disclosure>
      )}
      {race.tip.ratings && race.tip.ratings.length > 0 && (
        <section aria-labelledby={`ratings-${race.id}`}>
          <h3 id={`ratings-${race.id}`} className="mb-2 font-bold">{tx('tips.ratings')}</h3>
          <ul className="flex flex-col gap-2">
            {race.tip.ratings.map((rt) => {
              const r = name(rt.n)
              if (!r) return null
              return (
                <li key={rt.n} className="rounded-xl border border-border bg-card p-3">
                  <div className="flex items-center gap-3">
                    <Num n={rt.n} nr={r.nonRunner} />
                    <span className="min-w-0 flex-1 truncate font-semibold">{r.name}</span>
                    <span role="img" aria-label={tx('tips.hearts', { n: rt.hearts })} className="flex shrink-0 gap-0.5 text-gold">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Heart key={i} aria-hidden className={cn('size-4', i < rt.hearts ? 'fill-current' : 'text-border')} />
                      ))}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{rt.note}</p>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <p className="text-sm text-muted-foreground">{tx('tips.disclaimer')}</p>
    </div>
  )
}

export function NonRunners({ race }: { race: Race }) {
  const { tx } = useStore()
  const nr = race.runners.filter((x) => x.nonRunner)
  if (nr.length === 0) return null
  return (
    <section aria-label={tx('arr.nonRunners')} className="flex flex-col gap-1.5">
      <h3 className="text-sm font-bold">{tx('arr.nonRunners')}</h3>
      <ul className="flex flex-wrap gap-1.5">
        {nr.map((x) => (
          <li key={x.n} className="flex items-center gap-1.5 rounded-lg bg-muted px-2 py-1 text-sm">
            <Num n={x.n} nr compact />
            <span className="text-muted-foreground">{x.name}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ArrivalPanel({ race, status, embedded }: { race: Race; status: string; embedded?: boolean }) {
  const { t, tx, locale } = useStore()
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const gapLabel = (g: number) => (g <= 0.1 ? tx('arr.head') : g <= 0.25 ? tx('arr.neck') : `+ ${nf.format(g)} ${tx('arr.len')}`)
  if (status === 'cancelled') return <StateBlock kind="suspended" title={t('status.cancelled')} text={tx('arr.noneCancelled')} />
  if (!race.arrival) {
    if (race.resultPending || status === 'finished')
      return (
        <div className="flex flex-col gap-4">
          <StateBlock kind="empty" title={tx('arr.pending')} text={tx('arr.pendingText')} />
          <NonRunners race={race} />
        </div>
      )
    return <StateBlock kind="empty" title={t('race.arrival')} text={tx('arr.none')} />
  }
  const disq = race.disqualified ?? []
  const entries = arrivalEntries(race)
  const groups = [...new Set(entries.filter((e) => e.tied).map((e) => e.rank))]
  return (
    <div className="flex flex-col gap-4">
      {!embedded && <h2 className="text-lg font-bold">{tx('arr.final')}</h2>}
      <ol className="flex flex-col gap-2" aria-label={t('race.arrival')}>
        {entries.map((e) => {
          const r = race.runners.find((x) => x.n === e.n)!
          const res = race.result?.[e.idx]
          const levelWithPrev = e.tied && entries[e.idx - 1]?.rank === e.rank
          return (
            <li key={e.n} className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-3">
              <span className="w-6 text-center text-lg font-extrabold tabular-nums text-gold">
                <span className="sr-only">{tx('arr.pos', { n: e.rank })}</span>
                <span aria-hidden>{e.rank}{e.tied && '='}</span>
              </span>
              <Num n={e.n} />
              <Silk runner={r} size={42} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{r.name}</span>
                <span className="mt-0.5 flex flex-wrap gap-1 empty:hidden">
                  {e.tied && <DeadHeatBadge />}
                  {disq.includes(e.n) && <span className="rounded bg-destructive/10 px-1.5 text-xs font-semibold text-destructive">{tx('arr.disq')}</span>}
                </span>
                <span className="block truncate text-sm text-muted-foreground">{r.jockey}</span>
                {r.draw !== undefined && <span className="block text-xs text-muted-foreground">{tx('arr.draw', { n: r.draw })}</span>}
              </span>
              {res && (
                <span className="shrink-0 text-end">
                  <span className="block font-bold tabular-nums">
                    <span className="sr-only">{tx('arr.time')}: </span>
                    {formatRaceTime(res.time)}
                  </span>
                  {e.idx > 0 && (
                    <span className="block text-xs tabular-nums text-muted-foreground">
                      <span className="sr-only">{tx('arr.gap')}: </span>
                      {levelWithPrev ? tx('arr.deadHeat') : gapLabel(res.gap)}
                    </span>
                  )}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      {groups.map((g) => (
        <p key={g} className="text-sm text-muted-foreground">
          {tx('arr.deadHeatNote', { list: entries.filter((e) => e.rank === g).map((e) => e.n).join(' · '), pos: g })}
        </p>
      ))}
      <NonRunners race={race} />
      {race.analysis && (
        <section aria-labelledby={`ana-${race.id}`} className="rounded-xl bg-muted p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            <h3 id={`ana-${race.id}`} className="font-bold">{tx('ana.title')}</h3>
            <p className="text-sm text-muted-foreground">{tx('ana.updated', { time: race.analysis.updatedAt })}</p>
          </div>
          <p className="mt-2 max-w-prose text-pretty">{race.analysis.text}</p>
        </section>
      )}
    </div>
  )
}
