'use client'

import { DisciplineIcon } from './discipline-icon'
import { disciplineLabelKey } from '@/lib/discipline'
import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AlertTriangle, Check, CheckCircle2, CircleSlash, Clock, Flag, Inbox, Lock, Route, Trophy, Users, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatCountdown } from '@/lib/format'
import type { Race, RaceStatus, Runner } from '@/lib/mock'
import { GAMES, isOrdered, type GameId } from '@/lib/games'
import { presentGame, type GameImage } from '@/lib/game-presentation'
import { meetingCode } from '@/lib/meetings'
import { useRaceState, useStore } from './store'

function MetaChip({ Icon, children, tone = 'muted', compact = false, custom }: { Icon: typeof Clock; custom?: React.ReactNode; children: React.ReactNode; tone?: 'muted' | 'accent'; compact?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded text-xs font-medium leading-4 tabular-nums', compact ? 'px-1' : 'px-1.5 py-px', tone === 'accent' ? 'bg-accent text-accent-foreground' : 'bg-muted text-foreground')}>
      {custom ?? (!compact && <Icon className="size-3 shrink-0 text-primary" aria-hidden />)}
      {children}
    </span>
  )
}

/** Key race facts as compact chips; the prize is shown only where it is relevant (race header). */
export function RaceMeta({ race, withPrize = false, compact = false, className }: { race: Race; withPrize?: boolean; compact?: boolean; className?: string }) {
  const { t, fmt } = useStore()
  const runners = race.runners.filter((x) => !x.nonRunner).length
  return (
    <ul className={cn('flex flex-wrap items-center gap-x-1 gap-y-0.5', className)}>
      <li><MetaChip compact={compact} Icon={Clock}>{race.time}</MetaChip></li>
      <li><MetaChip compact={compact} Icon={Flag} custom={<DisciplineIcon code={race.discipline} className="size-3 shrink-0 text-primary" />}>{t(disciplineLabelKey(race.discipline))}</MetaChip></li>
      <li><MetaChip compact={compact} Icon={Route}>{race.distance} m</MetaChip></li>
      <li><MetaChip compact={compact} Icon={Users}>{runners} {t('c.runners').toLowerCase()}</MetaChip></li>
      {withPrize && (
        <li>
          <MetaChip Icon={Trophy} tone="accent">
            <span className="sr-only">{t('race.prize')}: </span>
            {fmt(race.prize * 1000)}
          </MetaChip>
        </li>
      )}
    </ul>
  )
}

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
    <span className={cn('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold', cls)}>
      <Icon className="size-3" aria-hidden />
      {t(`status.${status}` as 'status.open')}
    </span>
  )
}

const OUTLINE = '#111'
const TORSO = 'M64 96L92 82H128L156 96L168 130V246H52V130Z'
const SLEEVE = 'M64 96L50 104Q24 140 6 192V214L34 234L56 218Q76 175 80 138L66 120Z'
const CAP = 'M72 40Q72 6 110 6Q148 6 148 40Q110 48 72 40Z'
const SILK_PATTERNS = 10

/** Torso, sleeve and cap treatments, modelled on registered racing colours (halves, hoops, stripes, sash, quarters, diamond, spots, cross-belts). */
function silkLayers(kind: number, a: string, b: string) {
  const hoops = (ys: number[], h: number) => ys.map((y) => <rect key={y} x="0" y={y} width="220" height={h} fill={b} />)
  const capStripes = <><rect x="90" y="0" width="20" height="60" fill={b} /><rect x="128" y="0" width="30" height="60" fill={b} /></>
  switch (kind) {
    case 0: // plain body, contrasting sleeves and cap
      return { torso: null, sleeve: <rect width="220" height="260" fill={b} />, sleeveBase: a, cap: <rect width="220" height="60" fill={b} />, capBase: a }
    case 1: // hoops
      return { torso: hoops([112, 148, 184, 220], 18), sleeve: hoops([130, 160, 190, 220], 14), sleeveBase: a, cap: capStripes, capBase: a }
    case 2: // vertical halves
      return { torso: <rect x="110" y="0" width="110" height="260" fill={b} />, sleeve: <rect width="220" height="260" fill={b} />, sleeveBase: a, cap: <rect x="110" y="0" width="60" height="60" fill={b} />, capBase: a }
    case 3: // horizontal halves (yoke over skirt)
      return { torso: <rect x="0" y="170" width="220" height="90" fill={b} />, sleeve: null, sleeveBase: a, cap: capStripes, capBase: a }
    case 4: // sash
      return { torso: <path d="M52 100L96 84L168 190V246L150 246L52 150Z" fill={b} />, sleeve: null, sleeveBase: a, cap: <rect width="220" height="60" fill={b} />, capBase: a }
    case 5: // spots
      return { torso: <>{[[84, 130], [136, 130], [110, 164], [78, 198], [142, 198], [110, 230]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="13" fill={b} />)}</>, sleeve: null, sleeveBase: a, cap: <circle cx="110" cy="22" r="14" fill={b} />, capBase: a }
    case 6: // vertical stripes
      return { torso: <>{[66, 98, 130].map((x) => <rect key={x} x={x} y="0" width="16" height="260" fill={b} />)}<rect x="150" y="0" width="30" height="260" fill={b} /></>, sleeve: <rect width="220" height="260" fill={b} />, sleeveBase: a, cap: capStripes, capBase: a }
    case 7: // diamond
      return { torso: <path d="M110 118L158 176L110 234L62 176Z" fill={b} />, sleeve: <rect width="220" height="260" fill={b} />, sleeveBase: a, cap: <rect width="220" height="60" fill={b} />, capBase: a }
    case 8: // quarters
      return { torso: <><rect x="0" y="0" width="110" height="170" fill={b} /><rect x="110" y="170" width="110" height="90" fill={b} /></>, sleeve: null, sleeveBase: a, cap: <rect x="110" y="0" width="60" height="60" fill={b} />, capBase: a }
    default: // cross-belts
      return { torso: <><path d="M52 100L70 94L168 220V246H146L52 140Z" fill={b} /><path d="M168 100L150 94L52 220V246H74L168 140Z" fill={b} /></>, sleeve: null, sleeveBase: a, cap: capStripes, capBase: a }
  }
}

/** Jockey silk (casaque) with cap, drawn like the registered racing colours shown by PMU: jacket, sleeves with cuffs, collar, buttons and segmented cap. */
export function Silk({ runner, size = 32 }: { runner: Runner; size?: number }) {
  const [a, b] = runner.silk
  const id = useId()
  const [imgFailed, setImgFailed] = useState(false)
  let h = 0
  for (const c of runner.name) h = (h * 31 + c.charCodeAt(0)) | 0
  const kind = Math.abs(h) % SILK_PATTERNS
  const { torso, sleeve, sleeveBase, cap, capBase } = silkLayers(kind, a, b)
  if (runner.silkUrl && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={runner.silkUrl} alt="" width={Math.round(size * 0.84)} height={size} loading="lazy" onError={() => setImgFailed(true)} className="shrink-0 object-contain" style={{ width: Math.round(size * 0.84), height: size }} />
    )
  }
  const sleeveShape = (flip: boolean) => (
    <g transform={flip ? 'translate(220 0) scale(-1 1)' : undefined}>
      <path d={SLEEVE} fill={sleeveBase} />
      {sleeve && <g clipPath={`url(#${id}s)`}>{sleeve}</g>}
      <path d={SLEEVE} fill="none" stroke={OUTLINE} strokeWidth="5" strokeLinejoin="round" />
      <path d="M6 214L34 234" stroke={OUTLINE} strokeWidth="10" strokeLinecap="round" />
    </g>
  )
  return (
    <svg width={Math.round(size * 0.84)} height={size} viewBox="0 0 220 261" aria-hidden className="shrink-0">
      <defs>
        <clipPath id={`${id}t`}><path d={TORSO} /></clipPath>
        <clipPath id={`${id}s`}><path d={SLEEVE} /></clipPath>
        <clipPath id={`${id}c`}><path d={CAP} /></clipPath>
      </defs>
      {sleeveShape(false)}
      {sleeveShape(true)}
      <path d={TORSO} fill={a} />
      {torso && <g clipPath={`url(#${id}t)`}>{torso}</g>}
      <path d={TORSO} fill="none" stroke={OUTLINE} strokeWidth="5" strokeLinejoin="round" />
      {[120, 152, 184, 216].map((y) => <circle key={y} cx="110" cy={y} r="5" fill="#fff" />)}
      <path d="M90 82L96 66H124L130 82L110 94Z" fill="#9a9a9a" stroke={OUTLINE} strokeWidth="5" strokeLinejoin="round" />
      <path d={CAP} fill={capBase} />
      <g clipPath={`url(#${id}c)`}>{cap}</g>
      <path d={CAP} fill="none" stroke={OUTLINE} strokeWidth="5" strokeLinejoin="round" />
      <path d="M70 38Q110 54 150 38L152 48Q110 62 68 48Z" fill={OUTLINE} />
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

/** Fixed-size game artwork: every logo sits in the same box, keeps its aspect ratio, and games without artwork use an icon and name in that box. */
export function GameLogo({ game, height = 32, showName }: { game: GameId; height?: number; showName?: boolean }) {
  const gameOf = useGame()
  const p = gameOf(game)
  if (p.image) {
    return (
      <span className="flex w-full items-center justify-center" style={{ height }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/games/${p.image.file}.webp`} alt="" loading="lazy" decoding="async" className="max-h-full max-w-full object-contain" style={{ aspectRatio: `${p.image.w} / ${p.image.h}` }} />
        <span className="sr-only">{p.name}</span>
      </span>
    )
  }
  const def = GAMES[game]
  return (
    <span className="flex w-full items-center justify-center gap-1.5 text-xs font-bold leading-tight" style={{ minHeight: height }}>
      <GameIcon game={game} k={def.k} ordered={isOrdered(def, false)} placed={game.includes('place')} size={14} />
      {(showName ?? true) && <span className="text-center">{p.name}</span>}
    </span>
  )
}

/** Selectable game: bare artwork, selection is a check pinned to its top-right corner; a padded pseudo-element keeps a comfortable touch target. */
export function GameChoice({ game, selected, onSelect }: { game: GameId; selected: boolean; onSelect: () => void }) {
  const gameOf = useGame()
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={gameOf(game).name}
      onClick={onSelect}
      className="relative flex w-fit shrink-0 items-center justify-center rounded-md transition-opacity before:absolute before:-inset-1.5 before:content-[''] hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <GameLogo game={game} height={28} />
      {selected && (
        <span aria-hidden className="absolute -end-2 -top-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm ring-2 ring-background">
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}
    </button>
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
    <span className={cn('inline-flex shrink-0 items-center gap-1 font-mono text-sm font-semibold tabular-nums', className)}>
      <Clock className="size-3.5" aria-hidden />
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
    <span className="inline-flex h-7 min-w-10 shrink-0 items-center justify-center rounded-md bg-primary px-1.5 text-sm font-bold text-primary-foreground">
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
