'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getMeeting, type Race } from '@/lib/mock'
import { BetBuilder } from './bet-builder'
import { useHref, useRaceState, useStore } from './store'
import { Countdown, RaceNumber, StateBlock, StatusBadge } from './ui'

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
  const unit = tenant.stake.presets[0]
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
                <span className="font-semibold">{t(`game.${g}` as 'game.tierce')}</span>
                <span className="tabular-nums">{v ? v.map((m) => fmt(Math.round(m * unit))).join(' · ') : t('res.noRapport')}</span>
              </li>
            )
          })}
      </ul>
    </div>
  )
}

export function RaceView({ race }: { race: Race }) {
  const { t, fmt, locale } = useStore()
  const href = useHref()
  const { status } = useRaceState(race.id)
  const meeting = getMeeting(race.meetingId)
  const note = {
    suspended: t('race.suspendedNote'),
    closed: t('race.closedNote'),
    cancelled: t('race.cancelledNote'),
    finished: t('race.finishedNote'),
    open: '',
  }[status]

  return (
    <div className="flex flex-col gap-6">
      <Link href={href('/')} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
        <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
        {t('nav.programme')}
      </Link>
      <header className="rounded-2xl border border-border bg-card p-4 md:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <RaceNumber race={race} />
          <StatusBadge status={status} />
          <Countdown raceId={race.id} className="ms-auto" />
        </div>
        <h1 className="mt-3 text-balance text-2xl font-bold md:text-3xl">{race.name}</h1>
        <p className="mt-1 text-muted-foreground">
          {meeting?.venue} · {t('race.off', { time: race.time })} · {t(`race.${race.discipline}` as 'race.trot')} · {race.distance} m · {t('race.prize')} {fmt(race.prize * 1000)}
        </p>
      </header>
      {status === 'open' ? (
        <BetBuilder key={`${race.id}-${locale}`} race={race} />
      ) : (
        <>
          <StateBlock kind={status === 'finished' ? 'empty' : 'suspended'} title={t(`status.${status}` as 'status.open')} text={note} />
          {status === 'finished' && (
            <div className="flex flex-col gap-6">
              <div>
                <h2 className="mb-2 font-bold">{t('race.arrival')}</h2>
                <Arrival race={race} />
              </div>
              <Rapports race={race} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
