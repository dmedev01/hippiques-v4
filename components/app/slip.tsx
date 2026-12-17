'use client'

import Link from 'next/link'
import { CheckCircle2, ChevronDown, ChevronUp, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getMeeting, getRace } from '@/lib/mock'
import { GameLogo, useGame } from './ui'
import { useClock, useHref, useStore, type PlacedTicket, type Ticket } from './store'
import { cn } from '@/lib/utils'

function ticketClosed(tk: Ticket, sec: number) {
  const race = getRace(tk.raceId)
  if (!race) return true
  if (race.status !== 'open') return true
  return race.inMin * 60 - sec <= 0
}

function Chips({ label, nums }: { label: string; nums: number[] }) {
  return (
    <span className="flex flex-wrap items-center gap-1">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      {nums.map((n) => (
        <span key={n} className="flex size-6 items-center justify-center rounded bg-primary text-xs font-bold tabular-nums text-primary-foreground">{n}</span>
      ))}
    </span>
  )
}

function TicketLine({ tk, closed, onRemove }: { tk: Ticket; closed: boolean; onRemove?: () => void }) {
  const { t, tx, fmt } = useStore()
  const gameOf = useGame()
  const race = getRace(tk.raceId)
  const meeting = race ? getMeeting(race.meetingId) : undefined
  const champ = tk.formula === 'champ'
  return (
    <li className={cn('rounded-xl border border-border p-3', closed && 'border-destructive/50')}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0"><GameLogo game={tk.game} height={24} /></span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold">{champ ? tx('fm.champ') : tx('fm.standard')}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {meeting?.venue} · C{race?.num} {race?.name}
          </p>
          {champ ? (
            <div className="flex flex-col gap-1">
              <Chips label={tx('fm.base')} nums={tk.bases ?? []} />
              <Chips label={tx('fm.assocPlural')} nums={tk.associes ?? []} />
            </div>
          ) : (
            <Chips label={tk.ordered ? t('bet.ordered') : t('bet.unordered')} nums={tk.picks} />
          )}
          <p className="text-sm text-muted-foreground">{t('bet.formula', { c: tk.combos, u: fmt(tk.unit) })}</p>
          {closed && <p className="text-sm font-semibold text-destructive">{t('slip.raceClosed')}</p>}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="font-bold tabular-nums">{fmt(tk.cost)}</span>
          {onRemove && (
            <button type="button" onClick={onRemove} aria-label={t('slip.remove')} className="flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-destructive">
              <Trash2 className="size-5" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </li>
  )
}

export function SlipPanel({ inline }: { inline?: boolean }) {
  const sec = useClock()
  const href = useHref()
  const gameOf = useGame()
  const { t, tx, fmt, slip, slipOpen, setSlipOpen, removeTicket, clearSlip, confirmSlip, user, mode, balance, exclusion } = useStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [done, setDone] = useState<PlacedTicket[] | null>(null)
  const [deskCollapsed, setDeskCollapsed] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (slipOpen) headingRef.current?.focus({ preventScroll: true })
  }, [slipOpen])

  const total = slip.reduce((a, b) => a + b.cost, 0)
  const anyClosed = slip.some((s) => ticketClosed(s, sec))
  const insufficient = !!user && total > balance
  const excluded = exclusion !== 'none'

  if (inline ? !slipOpen : slip.length === 0 && !done) return null

  async function onConfirm() {
    setBusy(true)
    setError(false)
    const r = await confirmSlip()
    setBusy(false)
    if (r.ok) {
      setDone(r.tickets)
      setSlipOpen(true)
    } else setError(true)
  }

  function collapse() {
    setSlipOpen(false)
    setTimeout(() => document.getElementById('slip-toggle')?.focus(), 50)
  }

  function finish() {
    setDone(null)
    setError(false)
    collapse()
  }

  const body = deskCollapsed && 'xl:hidden'

  return (
    <aside
      data-slip
      aria-labelledby="slip-title"
      onKeyDown={(e) => e.key === 'Escape' && collapse()}
      className={cn(
        'z-30 flex flex-col overflow-hidden border border-border bg-card text-card-foreground shadow-xl',
        inline
          ? 'rounded-xl'
          : [
              'fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] max-h-[70dvh] rounded-t-2xl',
              'md:inset-x-auto md:end-0 md:top-16 md:bottom-0 md:max-h-none md:w-96 md:rounded-none md:rounded-s-2xl',
              'xl:sticky xl:top-20 xl:bottom-auto xl:end-auto xl:z-10 xl:max-h-[calc(100dvh-6rem)] xl:w-80 xl:shrink-0 xl:rounded-2xl xl:shadow-none',
              'motion-safe:transition-transform motion-safe:duration-200',
              !slipOpen && 'max-xl:invisible max-xl:translate-y-full md:max-xl:translate-y-0 md:max-xl:ltr:translate-x-full md:max-xl:rtl:-translate-x-full',
            ],
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border p-3">
        <div className="min-w-0">
          <h2 id="slip-title" ref={headingRef} tabIndex={-1} className="text-lg font-bold outline-none">
            {done ? t('slip.confirmedTitle') : t('slip.title')}
          </h2>
          {!done && slip.length > 0 && (
            <p className="text-sm text-muted-foreground tabular-nums">
              {slip.length} · {fmt(total)}
            </p>
          )}
        </div>
        <button type="button" onClick={collapse} aria-label={tx('slip.collapse')} className={cn('flex size-11 items-center justify-center rounded-lg hover:bg-muted', !inline && 'xl:hidden')}>
          <X className="size-5" aria-hidden />
        </button>
        {!inline && (
          <button
            type="button"
            onClick={() => setDeskCollapsed((v) => !v)}
            aria-expanded={!deskCollapsed}
            aria-label={deskCollapsed ? tx('slip.expand') : tx('slip.collapse')}
            className="hidden size-11 items-center justify-center rounded-lg hover:bg-muted xl:flex"
          >
            {deskCollapsed ? <ChevronDown className="size-5" aria-hidden /> : <ChevronUp className="size-5" aria-hidden />}
          </button>
        )}
      </div>

      <div className={cn('min-h-0 flex-1 overflow-y-auto p-3', body)}>
        {done ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-3 rounded-xl bg-accent p-3 text-accent-foreground">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden />
              <p>{t('slip.confirmedText')}</p>
            </div>
            <ul className="flex flex-col gap-2">
              {done.map((p) => (
                <li key={p.id} className="rounded-xl border border-border p-3">
                  <p className="font-mono text-sm font-bold tracking-wide">{p.ref}</p>
                  <p className="text-sm">
                    {gameOf(p.game).name} · {p.raceId} · {p.picks.join(p.ordered ? ' › ' : ' · ')}
                  </p>
                  <p className="text-sm font-semibold tabular-nums">{fmt(p.cost)}</p>
                </li>
              ))}
            </ul>
            <button type="button" onClick={finish} className="min-h-12 rounded-lg bg-primary font-semibold text-primary-foreground">
              {t('slip.keep')}
            </button>
          </div>
        ) : slip.length === 0 ? (
          <div className="py-6 text-center">
            <p className="font-semibold">{t('slip.empty')}</p>
            <p className="mt-1 text-muted-foreground">{t('slip.emptyText')}</p>
          </div>
        ) : (
          <>
            <ul className="flex flex-col gap-2">
              {slip.map((tk) => (
                <TicketLine key={tk.id} tk={tk} closed={ticketClosed(tk, sec)} onRemove={() => removeTicket(tk.id)} />
              ))}
            </ul>
            <button type="button" onClick={clearSlip} className="mt-2 min-h-11 text-sm font-semibold text-muted-foreground underline-offset-4 hover:underline">
              {t('slip.clear')}
            </button>
            <dl className="mt-2 flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
              <div className="flex justify-between">
                <dt>{t('slip.stakes')}</dt>
                <dd className="tabular-nums">{fmt(total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>{t('slip.fees')}</dt>
                <dd className="tabular-nums">{fmt(0)}</dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>{t('slip.total')}</dt>
                <dd className="tabular-nums">{fmt(total)}</dd>
              </div>
              {user && mode !== 'B' && (
                <div className="flex justify-between text-muted-foreground">
                  <dt>{t('slip.after')}</dt>
                  <dd className="tabular-nums">{fmt(balance - total)}</dd>
                </div>
              )}
            </dl>
          </>
        )}
      </div>

      {!done && slip.length > 0 && (
        <div className={cn('flex flex-col gap-2 border-t border-border p-3', body)}>
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {t('slip.error')}
            </p>
          )}
          {insufficient && mode !== 'B' && <p className="text-sm font-semibold text-destructive">{t('slip.insufficient')}</p>}
          {excluded && <p className="text-sm font-semibold text-destructive">{t('slip.excluded')}</p>}
          {!user ? (
            <Link href={href('/compte')} onClick={() => setSlipOpen(false)} className="flex min-h-12 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">
              {mode === 'B' ? t('slip.externalLogin') : t('slip.loginNeeded')}
            </Link>
          ) : (
            <button
              type="button"
              disabled={busy || anyClosed || insufficient || excluded}
              onClick={onConfirm}
              className="min-h-12 rounded-lg bg-primary font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? t('slip.confirming') : t('slip.confirm', { n: slip.length })}
            </button>
          )}
        </div>
      )}
    </aside>
  )
}
