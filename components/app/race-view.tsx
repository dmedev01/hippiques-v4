'use client'

import Link from 'next/link'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { getMeeting, getRace, type Race } from '@/lib/mock'
import { BetBuilder } from './bet-builder'
import { useHref, useRaceState, useStore } from './store'
import { Countdown, Loadable, MeetingName, RaceNumber, Skeleton, StateBlock, StatusBadge, useGame } from './ui'
import { ArrivalPanel, RunnerList, TipsPanel } from './race-tabs'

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

export function Rapports({ race }: { race: Race }) {
  const { t, fmt, tenant } = useStore()
  const gameOf = useGame()
  const unit = tenant.stake.presets[0]
  const { tx } = useStore()
  if (!race.rapports) return null
  return (
    <div>
      <h3 className="mb-1 font-bold">{t('res.rapports')}</h3>
      <p className="mb-3 text-sm text-muted-foreground">{t('res.perStake', { u: fmt(unit) })}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {race.games
          .filter((g) => tenant.games.includes(g))
          .map((g) => {
            const v = race.rapports?.[g]
            return (
              <li key={g} className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2 text-sm">
                <span className="font-semibold">{gameOf(g).name}</span>
                <span className="tabular-nums">{v ? v.map((m) => fmt(Math.round(m * unit))).join(' · ') : t('res.noRapport')}</span>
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
      <details className="rounded-xl border border-border bg-card p-3 text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">{tx('rap.formulas')}</summary>
        <p className="mt-1 text-muted-foreground">{tx('rap.formulaText')}</p>
      </details>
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
        <p className="mt-1 text-muted-foreground">
          {meeting && <MeetingName venue={meeting.venue} compact />} · {t('race.off', { time: race.time })} · {t(`race.${race.discipline}` as 'race.trot')} · {race.distance} m · {t('race.prize')} {fmt(race.prize * 1000)}{meeting && ` · ${t('prog.going')}: ${meeting.going}`}
        </p>
      </header>

      <div role="tablist" aria-label={tx('tab.label')} className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 md:mx-0 md:px-0">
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
              <BetBuilder key={`${race.id}-${locale}-${user ? 1 : 0}`} race={race} />
            ) : (
              <div className="flex flex-col gap-4">
                <StateBlock kind={status === 'finished' ? 'empty' : 'suspended'} title={status === 'finished' ? tx('race.resultsReady') : t(`status.${status}` as 'status.open')} text={note} />
                <RunnerList race={race} />
              </div>
            ))}
          {tab === 'tips' && <TipsPanel race={race} />}
          {tab === 'perf' && <RunnerList race={race} detailed />}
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
