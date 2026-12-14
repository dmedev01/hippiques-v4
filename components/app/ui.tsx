'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, CircleSlash, Clock, Inbox, Lock, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCountdown } from '@/lib/format'
import type { Race, RaceStatus, Runner } from '@/lib/mock'
import type { GameId } from '@/lib/games'
import { presentGame, type GameImage } from '@/lib/game-presentation'
import { meetingCode } from '@/lib/meetings'
import { useRaceState, useStore } from './store'

export function StatusBadge({ status }: { status: RaceStatus | 'closed' }) {
  const { t } = useStore()
  const map = {
    open: { cls: 'bg-accent text-accent-foreground', Icon: CheckCircle2 },
    closed: { cls: 'bg-muted text-muted-foreground', Icon: Lock },
    suspended: { cls: 'bg-warning/15 text-warning', Icon: AlertTriangle },
    finished: { cls: 'bg-secondary text-secondary-foreground', Icon: CheckCircle2 },
    cancelled: { cls: 'bg-destructive/10 text-destructive', Icon: CircleSlash },
  } as const
  const { cls, Icon } = map[status]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', cls)}>
      <Icon className="size-3.5" aria-hidden />
      {t(`status.${status}` as 'status.open')}
    </span>
  )
}

export function Silk({ runner, size = 32 }: { runner: Runner; size?: number }) {
  const [a, b] = runner.silk
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <path d="M11 4h10l1.5 2.5L28 11l-3 8-3-1.5V28H10V17.5L7 19l-3-8 5.5-4.5z" fill={a} stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <path d="M13.5 6.5L16 12l2.5-5.5" fill={b} />
      <rect x="10" y="19" width="12" height="3.5" fill={b} />
      <circle cx="16" cy="3.5" r="2.5" fill={b} stroke="currentColor" strokeOpacity="0.35" />
    </svg>
  )
}

/** Resolves a game's tenant-specific name and artwork for the current tenant and language. */
export function useGame() {
  const { tenant, locale, t } = useStore()
  return useCallback(
    (g: GameId) => presentGame(tenant.gameFamily, g, locale, t(`game.${g}` as 'game.tierce')),
    [tenant.gameFamily, locale, t],
  )
}

export function GamePill({ image, height = 36 }: { image: GameImage; height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/games/${image.file}.webp`} alt="" width={Math.round((height * image.w) / image.h)} height={height} loading="lazy" decoding="async" className="shrink-0" style={{ height, width: 'auto' }} />
  )
}

/** Game pictogram: one numbered disc per horse to find; outline = placed, filled = win, arrows = order matters. */
export function GameIcon({ game, k, ordered, placed, size = 28 }: { game?: string; k: number; ordered: boolean; placed?: boolean; size?: number }) {
  const w = k * 12 + 4
  return (
    <svg width={(size * w) / 16} height={size} viewBox={`0 0 ${w} 16`} aria-hidden data-game={game} className="shrink-0">
      {Array.from({ length: k }, (_, i) => (
        <g key={i}>
          <circle cx={8 + i * 12} cy="8" r="5.5" fill={placed ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="1.5" />
          <text x={8 + i * 12} y="10.6" textAnchor="middle" fontSize="7" fontWeight="700" fill={placed ? 'currentColor' : 'var(--card)'}>
            {ordered ? i + 1 : ''}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse rounded-lg bg-muted', className)} />
}

/** Simulates request latency so loading, slow-network, timeout and retry states can be reviewed. */
export function Loadable({ resetKey, skeleton, children }: { resetKey: string; skeleton: React.ReactNode; children: React.ReactNode }) {
  const { net, tx } = useStore()
  const [phase, setPhase] = useState<'ready' | 'loading' | 'slow' | 'error'>('ready')
  const [attempt, setAttempt] = useState(0)
  const first = useRef(true)
  useEffect(() => {
    if (first.current && net === 'normal') {
      first.current = false
      return
    }
    first.current = false
    setPhase('loading')
    const timers: ReturnType<typeof setTimeout>[] = []
    if (net === 'normal') timers.push(setTimeout(() => setPhase('ready'), 500))
    if (net === 'slow') {
      timers.push(setTimeout(() => setPhase('slow'), 1800))
      timers.push(setTimeout(() => setPhase('ready'), 6000))
    }
    if (net === 'timeout') timers.push(setTimeout(() => setPhase('error'), 4000))
    return () => timers.forEach(clearTimeout)
  }, [resetKey, net, attempt])
  if (phase === 'ready') return <>{children}</>
  if (phase === 'error')
    return <StateBlock kind="error" title={tx('ld.timeout')} text={tx('ld.timeoutText')} action={<button type="button" onClick={() => setAttempt((a) => a + 1)} className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground">{tx('ld.retry')}</button>} />
  return (
    <div role="status" aria-busy="true" aria-label={tx('ld.loading')}>
      {phase === 'slow' && <p className="mb-3 rounded-lg bg-warning/15 px-3 py-2 text-sm font-semibold text-warning">{tx('ld.slow')}</p>}
      {skeleton}
    </div>
  )
}

export function Countdown({ raceId, className }: { raceId: string; className?: string }) {
  const { remaining, status } = useRaceState(raceId)
  const { t } = useStore()
  if (status !== 'open') return <StatusBadge status={status} />
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold', className)}>
      <Clock className="size-4" aria-hidden />
      <span className="sr-only">{t('race.startsIn')}</span>
      {formatCountdown(remaining)}
    </span>
  )
}

/** Full venue name where there is room, operator shortcode (e.g. VIN) on narrow screens. */
export function MeetingName({ venue, compact = false }: { venue: string; compact?: boolean }) {
  if (!compact) return <>{venue}</>
  return (
    <>
      <abbr title={venue} className="no-underline sm:hidden">
        {meetingCode(venue)}
      </abbr>
      <span className="hidden sm:inline">{venue}</span>
    </>
  )
}

export function RaceNumber({ race }: { race: Race }) {
  return (
    <span className="inline-flex h-8 min-w-11 items-center justify-center rounded-md bg-primary px-2 text-sm font-bold text-primary-foreground">
      {race.meetingId}C{race.num}
    </span>
  )
}

export function StateBlock({
  kind,
  title,
  text,
  action,
}: {
  kind: 'empty' | 'error' | 'offline' | 'suspended'
  title: string
  text: string
  action?: React.ReactNode
}) {
  const Icon = { empty: Inbox, error: AlertTriangle, offline: WifiOff, suspended: Lock }[kind]
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-6" aria-hidden />
      </span>
      <h2 className="text-lg font-semibold text-balance">{title}</h2>
      <p className="max-w-md text-pretty text-muted-foreground">{text}</p>
      {action}
    </div>
  )
}

export function PageHeading({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
      {intro && <p className="mt-1 max-w-2xl text-pretty text-muted-foreground">{intro}</p>}
    </div>
  )
}

export function LinkButton({ href, children, variant = 'primary', className }: { href: string; children: React.ReactNode; variant?: 'primary' | 'outline'; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors',
        variant === 'primary' ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border border-border bg-card hover:bg-muted',
        className,
      )}
    >
      {children}
    </Link>
  )
}
