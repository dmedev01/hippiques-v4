'use client'

import Link from 'next/link'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { getMeeting, getRace, type Race } from '@/lib/mock'
import { BetBuilder } from './bet-builder'
import { Disclosure } from './disclosure'
import { useHref, useRaceState, useStore } from './store'
import { Countdown, GameLogo, Loadable, MeetingName, RaceMeta, RaceNumber, Skeleton, StateBlock, StatusBadge, useGame } from './ui'
import { rapportRows, referenceStake } from '@/lib/rapports'
import { ArrivalPanel, RunnerList, TipsPanel } from './race-tabs'
import { PerformanceBoard } from './performances'

export function Arrival({ race }: { race: Race }) {
  const { t } = useStore()
  if (!race.arrival) return null
  return (
    <ol className="flex flex-wrap gap-2" aria-label={t('race.arrival')}>
      {race.arrival.map((n, i) => {
        const runner = race.runners.find((r) => r.n === n)
        return (
          <li key={n} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2">
            <span className="text-sm font-bold text-gold">{i + 1}</span>
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground tabular-nums">{n}</span>
            <span className="text-sm font-medium">{runner?.name}</span>
          </li>
        )
      })}
    </ol>
  )
}

const CATEGORY_KEY = { win: 'rap.win', place: 'rap.place', order: 'rap.order', disorder: 'rap.disorder' } as const

function Combo({ numbers, ordered }: { numbers: number[]; ordered: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      {numbers.map((n, i) => (
        <span key={`${n}-${i}`} className="flex items-center gap-1">
          {i > 0 && ordered && <ChevronRight className="size-3 text-muted-foreground rtl:rotate-180" aria-hidden />}
          <span className="flex size-6 items-center justify-center rounded bg-primary text-xs font-bold tabular-nums text-primary-foreground">{n}</span>
        </span>
      ))}
    </span>
  )
}

export function Rapports({ race }: { race: Race }) {
  const { t, fmt, tenant, tx } = useStore()
  if (!race.rapports) return null
  const games = race.games.filter((g) => tenant.games.includes(g))
  return (
    <div>
      <h3 className="mb-1 font-bold">{tx('rap.title')}</h3>
      {race.rapportsAt && <p className="mb-1 text-sm font-semibold">{tx('rap.oddsAt', { time: race.rapportsAt })}</p>}
      <p className="mb-3 text-sm text-muted-foreground">{tx('rap.intro', { stake: fmt(referenceStake(games[0], tenant.stake.presets[0])) })}</p>
      <ul className="grid gap-3 md:grid-cols-2">
        {games.map((g) => {
          const rows = rapportRows(race, g)
          const stake = referenceStake(g, tenant.stake.presets[0])
          return (
            <li key={g} className="rounded-xl border border-border bg-card p-3">
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-border pb-2">
                <span className="w-28"><GameLogo game={g} height={26} /></span>
                <span className="text-xs text-muted-foreground tabular-nums">{tx('rap.stake', { stake: fmt(stake) })}</span>
              </div>
              {rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">{t('res.noRapport')}</p>
              ) : (
                <dl className="flex flex-col gap-2">
                  {rows.map((row, i) => (
                    <div key={i} className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 flex-col gap-1">
                        <dt className="text-xs font-semibold text-muted-foreground">{tx(CATEGORY_KEY[row.category])}</dt>
                        <dd><Combo numbers={row.combo} ordered={row.category === 'order'} /></dd>
                      </div>
                      <span className="shrink-0 font-bold tabular-nums">{fmt(Math.round(row.mult * stake))}</span>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

type Tab = 'runners' | 'tips' | 'perf' | 'arrival' | 'rapports'
const TABS: Tab[] = ['runners', 'tips', 'perf', 'arrival', 'rapports']

function RapportsPanel({ race }: { race: Race }) {
  const { tx, t } = useStore()
  if (!race.rapports) return <StateBlock kind="empty" title={t('res.rapports')} text={tx('rap.none')} />
  return (
    <div className="flex flex-col gap-4">
      <Rapports race={race} />
      <Disclosure title={tx('rap.formulas')}>
        <p>{tx('rap.formulaText')}</p>
      </Disclosure>
    </div>
  )
}

export function RaceView({ race }: { race: Race }) {
  const { t, tx, fmt, locale, user } = useStore()
  const href = useHref()
  const { status } = useRaceState(race.id)
  const meeting = getMeeting(race.meetingId)
  const ids = meeting?.raceIds ?? []
  const at = ids.indexOf(race.id)
  const prev = at > 0 ? getRace(ids[at - 1]) : undefined
  const next = at >= 0 && at < ids.length - 1 ? getRace(ids[at + 1]) : undefined
  const [tab, setTab] = useState<Tab>('runners')
  const [focus, setFocus] = useState<number | null>(null)
  const openPerf = (n: number) => {
    setFocus(n)
    setTab('perf')
  }
  const refs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({})
  const note = {
    suspended: t('race.suspendedNote'),
    closed: t('race.closedNote'),
    cancelled: t('race.cancelledNote'),
    finished: t('race.finishedNote'),
    open: '',
  }[status]

  function onKey(e: React.KeyboardEvent, i: number) {
    const dir = (document.documentElement.dir === 'rtl' ? -1 : 1) * (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0)
    if (!dir) return
    e.preventDefault()
    const next = TABS[(i + dir + TABS.length) % TABS.length]
    setTab(next)
    refs.current[next]?.focus()
  }

  return (
    <div className="flex flex-col gap-5">
      <nav aria-label={tx('race.crumb')}>
        <ol className="flex flex-wrap items-center gap-x-1 text-sm">
          <li>
            <Link href={href('/')} className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary">
              <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
              {t('nav.programme')}
            </Link>
          </li>
          {meeting && (
            <li className="flex items-center gap-1 text-muted-foreground">
              <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
              <Link href={href('/')} className="inline-flex min-h-11 items-center hover:underline">
                {meeting.venue}
              </Link>
            </li>
          )}
          <li aria-current="page" className="flex items-center gap-1 font-semibold">
            <ChevronRight className="size-4 text-muted-foreground rtl:rotate-180" aria-hidden />
            C{race.num}
          </li>
        </ol>
      </nav>
      <header className="rounded-2xl border border-border bg-card p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <RaceNumber race={race} />
          <StatusBadge status={status} />
          {status === 'open' && <Countdown raceId={race.id} className="ms-auto" />}
        </div>
        <h1 className="mt-3 text-balance text-2xl font-bold md:text-3xl">{race.name}</h1>
        <RaceMeta race={race} withPrize className="mt-3" />
        {meeting && (
          <p className="mt-2 text-sm text-muted-foreground">
            <MeetingName venue={meeting.venue} compact /> · {t('prog.going')}: {meeting.going}
          </p>
        )}
      </header>

      <div role="tablist" aria-label={tx('tab.label')} className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((id, i) => (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el
            }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn('-mb-px min-h-12 shrink-0 border-b-2 px-4 text-sm font-semibold', tab === id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground')}
          >
            {tx(`tab.${id}` as 'tab.runners')}
          </button>
        ))}
      </div>

      <div key={tab} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} tabIndex={0} className="animate-in fade-in duration-200">
        <Loadable
          resetKey={race.id}
          skeleton={
            <div className="flex flex-col gap-2">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          }
        >
          {tab === 'runners' &&
            (status === 'open' ? (
              <BetBuilder key={`${race.id}-${locale}-${user ? 1 : 0}`} race={race} onOpenPerf={openPerf} />
            ) : (
              <div className="flex flex-col gap-4">
                <StateBlock kind={status === 'finished' ? 'empty' : 'suspended'} title={status === 'finished' ? tx('race.resultsReady') : t(`status.${status}` as 'status.open')} text={note} />
                <RunnerList race={race} onOpenPerf={openPerf} />
              </div>
            ))}
          {tab === 'tips' && <TipsPanel race={race} />}
          {tab === 'perf' && <PerformanceBoard race={race} focus={focus} onFocus={setFocus} />}
          {tab === 'arrival' && <ArrivalPanel race={race} status={status} />}
          {tab === 'rapports' && <RapportsPanel race={race} />}
        </Loadable>
      </div>

      <nav aria-label={tx('race.quick')} className="grid grid-cols-2 gap-2 border-t border-border pt-4">
        {prev ? (
          <Link href={href(`/course/${prev.id}`)} className="flex min-h-14 items-center gap-2 rounded-xl border border-border bg-card p-3 text-start hover:bg-muted">
            <ChevronLeft className="size-5 shrink-0 rtl:rotate-180" aria-hidden />
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">{tx('race.prev')}</span>
              <span className="block truncate text-sm font-semibold">C{prev.num} · {prev.name}</span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={href(`/course/${next.id}`)} className="flex min-h-14 items-center justify-end gap-2 rounded-xl border border-border bg-card p-3 text-end hover:bg-muted">
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">{tx('race.next')}</span>
              <span className="block truncate text-sm font-semibold">C{next.num} · {next.name}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 rtl:rotate-180" aria-hidden />
          </Link>
        ) : (
          <span />
        )}
        <Link href={href('/')} className="flex min-h-11 items-center justify-center rounded-lg border border-border text-sm font-semibold hover:bg-muted">
          {tx('race.allRaces')}
        </Link>
        <Link href={href('/resultats')} className="flex min-h-11 items-center justify-center rounded-lg border border-border text-sm font-semibold hover:bg-muted">
          {tx('race.resultsLink')}
        </Link>
      </nav>
    </div>
  )
}
