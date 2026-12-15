'use client'

import { Cloud, CloudRain, CloudSun, Sun } from 'lucide-react'
import type { Meeting } from '@/lib/mock'
import { useStore } from './store'

const ICONS = { sun: Sun, partly: CloudSun, cloud: Cloud, rain: CloudRain } as const

/**
 * Compact forecast for a meeting's venue and date.
 * Prototype data is mocked per meeting (lib/mock.ts). Production needs a weather provider queried with the
 * racecourse coordinates and the meeting date, never the player's location; ground condition ("going") is separate.
 */
export function Weather({ meeting }: { meeting: Meeting }) {
  const { tx, locale } = useStore()
  const { kind, temp, rain } = meeting.weather
  const Icon = ICONS[kind]
  const label = tx(`wx.${kind}` as 'wx.sun')
  const degrees = new Intl.NumberFormat(locale, { style: 'unit', unit: 'celsius', maximumFractionDigits: 0 }).format(temp)
  return (
    <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground" title={tx('wx.title', { venue: meeting.venue })}>
      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
      <span className="sr-only">{tx('wx.title', { venue: meeting.venue })}: </span>
      <span>{label}</span>
      <span aria-hidden>·</span>
      <span className="font-semibold tabular-nums text-foreground">{degrees}</span>
      {rain !== undefined && (
        <>
          <span aria-hidden>·</span>
          <span className="tabular-nums">{tx('wx.chance', { n: rain })}</span>
        </>
      )}
    </p>
  )
}
