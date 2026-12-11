'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { MEETINGS, RACES, getRace } from '@/lib/mock'
import { longDate } from '@/lib/format'
import { useClock, useHref, useStore } from './store'
import { Countdown, RaceNumber, StatusBadge } from './ui'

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

export function Programme({ compact }: { compact?: boolean }) {
  const { t, locale } = useStore()
  const href = useHref()
  return (
    <div className="flex flex-col gap-8">
      {!compact && (
        <section className="relative isolate overflow-hidden rounded-2xl">
          <Image src="/images/hero-track.png" alt="" fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          <div className="flex min-h-72 flex-col justify-end gap-4 p-4 md:min-h-96 md:p-8">
            <div className="text-white">
              <p className="text-sm font-semibold opacity-90">{longDate(new Date(), locale)}</p>
              <h1 className="text-balance text-3xl font-extrabold md:text-5xl">{t('prog.title')}</h1>
              <p className="mt-1 opacity-90">{t('prog.counts', { m: MEETINGS.length, r: RACES.length })}</p>
            </div>
            <NextRace />
          </div>
        </section>
      )}
      {compact && <h1 className="text-xl font-bold">{t('prog.title')}</h1>}
      <p className="-mb-4 text-muted-foreground">{t('prog.hint')}</p>
      {MEETINGS.map((m) => (
        <section key={m.id} aria-labelledby={`m-${m.id}`}>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id={`m-${m.id}`} className="text-xl font-bold">
              {m.id} · {m.venue} <span className="text-base font-medium text-muted-foreground">({m.country})</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('prog.going')}: {m.going}
            </p>
          </div>
          <ul className="grid gap-2 md:grid-cols-2">
            {m.raceIds.map((id) => {
              const r = getRace(id)!
              return (
                <li key={id}>
                  <Link href={href(`/course/${id}`)} className="flex min-h-20 items-center gap-3 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted">
                    <RaceNumber race={r} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{r.name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {r.time} · {t(`race.${r.discipline}` as 'race.trot')} · {r.distance} m · {r.runners.filter((x) => !x.nonRunner).length} {t('c.runners').toLowerCase()}
                      </span>
                    </span>
                    <span className="flex flex-col items-end gap-1 text-sm">
                      <Countdown raceId={id} />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export { StatusBadge }
