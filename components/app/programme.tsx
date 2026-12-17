'use client'

import Image from 'next/image'
import Link from 'next/link'
import { CalendarDays, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { MEETINGS, RACES, getRace } from '@/lib/mock'
import { longDate } from '@/lib/format'
import { useClock, useHref, useStore } from './store'
import { Countdown, Loadable, RaceMeta, RaceNumber, Skeleton, StateBlock, StatusBadge } from './ui'
import { TicketCheck } from './ticket-check'
import { Weather } from './weather'
import { RaceGames } from './race-games'

function NextRace() {
  const sec = useClock()
  const { t } = useStore()
  const href = useHref()
  const next = RACES.filter((r) => r.status === 'open' && r.inMin * 60 - sec > 0).sort((a, b) => a.inMin - b.inMin)[0]
  if (!next) return null
  return (
    <Link href={href(`/course/${next.id}`)} className="flex flex-col gap-2 rounded-2xl bg-card/95 p-4 text-card-foreground shadow-lg backdrop-blur sm:max-w-sm">
      <span className="text-sm font-semibold text-muted-foreground">{t('prog.next')}</span>
      <span className="flex items-center gap-2">
        <RaceNumber race={next} />
        <span className="truncate font-bold">{next.name}</span>
      </span>
      <span className="flex items-center justify-between">
        <Countdown raceId={next.id} className="text-xl" />
        <span className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
          {t('prog.viewRace')}
          <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
        </span>
      </span>
    </Link>
  )
}

function DateBar({ offset, setOffset }: { offset: number; setOffset: (n: number) => void }) {
  const { tx, locale } = useStore()
  const day = (n: number) => {
    const d = new Date()
    d.setDate(d.getDate() + n)
    return d
  }
  const short = (n: number) => day(n).toLocaleDateString(locale, { weekday: 'short', day: '2-digit', month: '2-digit' })
  const iso = (n: number) => {
    const d = day(n)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  const quick = [-1, 0, 1, 2, 3]
  const label = (n: number) => (n === -1 ? tx('date.yesterday') : n === 0 ? tx('date.today') : n === 1 ? tx('date.tomorrow') : short(n).split(' ')[0])
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div role="group" aria-label={tx('date.pick')} className="flex gap-2 md:pb-1">
        {quick.map((n) => (
          <button key={n} type="button" aria-pressed={offset === n} onClick={() => setOffset(n)} className={cn('min-h-14 min-w-0 flex-[1.3_1_0%] flex-col items-center justify-center rounded-xl border px-1 text-sm md:min-w-20 md:flex-none md:px-3', n > 1 ? 'hidden md:flex' : 'flex', offset === n ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted')}>
            <span className="max-w-full truncate text-[0.6875rem] font-semibold uppercase opacity-90 md:text-xs md:tracking-wide">{label(n)}</span>
            <span className="font-bold tabular-nums">{short(n).replace(/^\S+\s/, '')}</span>
          </button>
        ))}
        <label className={cn('relative flex min-h-14 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 text-sm focus-within:ring-2 focus-within:ring-ring md:hidden', offset < -1 || offset > 1 ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>
          <CalendarDays className="size-5" aria-hidden />
          {(offset < -1 || offset > 1) && <span className="text-xs font-bold tabular-nums">{short(offset).replace(/^\S+\s/, '')}</span>}
          <span className="sr-only">{tx('date.pick')}</span>
          <input
            type="date"
            value={iso(offset)}
            onClick={(e) => e.currentTarget.showPicker?.()}
            onChange={(e) => {
              if (!e.target.value) return
              setOffset(Math.round((new Date(e.target.value + 'T12:00:00').getTime() - new Date(iso(0) + 'T12:00:00').getTime()) / 86400000))
            }}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      <div className="hidden items-center gap-2 md:flex">
        <button type="button" onClick={() => setOffset(offset - 1)} aria-label={tx('date.prev')} className="flex size-11 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted">
          <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
        </button>
        <label className="relative flex min-h-11 flex-1 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold md:flex-none">
          <CalendarDays className="size-4 text-primary" aria-hidden />
          <span className="sr-only">{tx('date.pick')}</span>
          <input
            type="date"
            value={iso(offset)}
            onChange={(e) => {
              if (!e.target.value) return
              const diff = Math.round((new Date(e.target.value + 'T12:00:00').getTime() - new Date(iso(0) + 'T12:00:00').getTime()) / 86400000)
              setOffset(diff)
            }}
            className="min-h-10 w-full bg-transparent tabular-nums"
          />
        </label>
        <button type="button" onClick={() => setOffset(offset + 1)} aria-label={tx('date.next')} className="flex size-11 items-center justify-center rounded-lg border border-border bg-card hover:bg-muted">
          <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
        </button>
      </div>
    </div>
  )
}

function MeetingBoard({ offset, dateLabel }: { offset: number; dateLabel: string }) {
  const { t, tx } = useStore()
  const sec = useClock()
  const href = useHref()
  const firstOpen = MEETINGS.find((m) => m.raceIds.some((id) => getRace(id)?.status === 'open')) ?? MEETINGS[0]
  const [sel, setSel] = useState(firstOpen.id)
  const m = MEETINGS.find((x) => x.id === sel) ?? MEETINGS[0]
  void sec
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">{offset === 0 ? tx('today.title') : offset === -1 ? tx('today.titleYesterday') : offset === 1 ? tx('today.titleTomorrow') : tx('today.titleDate', { date: dateLabel })}</h2>
      <div role="group" aria-label={tx('today.pickMeeting')} className="grid gap-2 sm:grid-cols-2">
        {MEETINGS.map((x) => {
          const open = x.raceIds.map((id) => getRace(id)!).filter((r) => r.status === 'open').sort((a, b) => a.inMin - b.inMin)[0]
          return (
            <button key={x.id} type="button" aria-pressed={sel === x.id} onClick={() => setSel(x.id)} className={cn('flex min-h-20 items-center gap-3 rounded-xl border p-3 text-start', sel === x.id ? 'border-primary bg-accent' : 'border-border bg-card hover:bg-muted')}>
              <span className="flex h-10 min-w-11 items-center justify-center rounded-md bg-primary px-2 font-bold text-primary-foreground">{x.id}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">
                  {x.venue} <span className="font-medium text-muted-foreground">({x.country})</span>
                </span>
                <span className="block text-sm text-muted-foreground">{tx('today.races', { n: x.raceIds.length })} · {open ? tx('today.nextOff', { time: open.time }) : tx('today.allDone')}</span>
              </span>
            </button>
          )
        })}
      </div>
      <section aria-labelledby="meeting-title">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="meeting-title" className="text-lg font-bold">
            {m.id} · {m.venue}
          </h3>
          <Weather meeting={m} />
        </div>
        <ul className="grid gap-2 md:grid-cols-2">
          {m.raceIds.map((id) => {
            const r = getRace(id)!
            return (
              <li key={id}>
                <Link href={href(`/course/${id}`)} className="flex items-start gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 transition-colors hover:bg-muted">
                  <RaceNumber race={r} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="min-w-0 truncate font-semibold">{r.name}</span>
                      <Countdown raceId={id} />
                    </span>
                    <RaceMeta race={r} compact className="mt-1" />
                    <RaceGames race={r} />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

export function Programme({ compact }: { compact?: boolean }) {
  const { t, tx, locale } = useStore()
  const [offset, setOffset] = useState(0)
  const dateLabel = (() => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return longDate(d, locale)
  })()
  return (
    <div className="flex flex-col gap-6">
      {!compact && (
        <section className="relative isolate overflow-hidden rounded-2xl">
          <Image src="/images/hero-track.png" alt="" fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="-z-10 object-cover" />
          <div className="hero-scrim absolute inset-0 -z-10" />
          <div className="flex min-h-64 flex-col justify-end gap-4 p-4 md:min-h-80 md:p-8">
            <div className="hero-text">
              <p className="text-sm font-semibold">{longDate(new Date(), locale)}</p>
              <h1 className="text-balance text-3xl font-extrabold md:text-5xl">{t('prog.title')}</h1>
              <p className="mt-1 font-medium">{t('prog.counts', { m: MEETINGS.length, r: RACES.length })}</p>
            </div>
            <NextRace />
          </div>
        </section>
      )}
      {compact && <h1 className="text-xl font-bold">{t('prog.title')}</h1>}
      <DateBar offset={offset} setOffset={setOffset} />
      <Loadable
        resetKey={`d${offset}`}
        skeleton={
          <div className="flex flex-col gap-3">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        }
      >
        {offset === 0 ? (
          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <MeetingBoard offset={offset} dateLabel={dateLabel} />
            {!compact && (
              <aside aria-label={tx('tk.title')}>
                <TicketCheck />
              </aside>
            )}
          </div>
        ) : (
          <StateBlock
            kind="empty"
            title={offset < 0 ? tx('date.none', { d: dateLabel }) : tx('date.future', { d: dateLabel })}
            text={offset < 0 ? tx('date.noneText') : tx('date.futureText')}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => setOffset(0)} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">
                  {tx('date.backToday')}
                </button>
                <button type="button" onClick={() => setOffset(offset)} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-muted">
                  <RefreshCw className="size-4" aria-hidden />
                  {tx('date.refresh')}
                </button>
              </div>
            }
          />
        )}
      </Loadable>
    </div>
  )
}

export { StatusBadge }
