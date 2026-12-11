'use client'

import Link from 'next/link'
import { AlertTriangle, CheckCircle2, CircleSlash, Clock, Inbox, Lock, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCountdown } from '@/lib/format'
import type { Race, RaceStatus, Runner } from '@/lib/mock'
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

export function Silk({ runner, size = 28 }: { runner: Runner; size?: number }) {
  const [a, b] = runner.silk
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden className="shrink-0 rounded-md border border-border">
      <rect width="28" height="28" fill={a} />
      <path d="M0 0 L28 28 M28 0 L0 28" stroke={b} strokeWidth="5" opacity={0.0} />
      <rect y="11" width="28" height="6" fill={b} />
    </svg>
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
