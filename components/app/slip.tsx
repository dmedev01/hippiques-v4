'use client'

import Link from 'next/link'
import { CheckCircle2, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { getRace } from '@/lib/mock'
import { useGame } from './ui'
import { useClock, useHref, useStore, type PlacedTicket, type Ticket } from './store'
import { cn } from '@/lib/utils'

function ticketClosed(tk: Ticket, sec: number) {
  const race = getRace(tk.raceId)
  if (!race) return true
  if (race.status !== 'open') return true
  return race.inMin * 60 - sec <= 0
}

function TicketLine({ tk, closed, onRemove }: { tk: Ticket; closed: boolean; onRemove?: () => void }) {
  const { t, fmt } = useStore()
  const gameOf = useGame()
  const race = getRace(tk.raceId)
  return (
    <li className={cn('rounded-xl border border-border p-3', closed && 'border-destructive/50')}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold">
            {gameOf(tk.game).name}
            <span className="ms-2 font-normal text-muted-foreground">
              {tk.raceId} · {race?.name}
            </span>
          </p>
          <p className="mt-1 text-sm">
            {tk.picks.join(tk.ordered ? ' › ' : ' · ')} <span className="text-muted-foreground">({tk.ordered ? t('bet.ordered') : t('bet.unordered')})</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('bet.formula', { c: tk.combos, u: fmt(tk.unit) })}
          </p>
          {closed && <p className="mt-1 text-sm font-semibold text-destructive">{t('slip.raceClosed')}</p>}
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

export function SlipSheet() {
  const ref = useRef<HTMLDialogElement>(null)
  const sec = useClock()
  const href = useHref()
  const gameOf = useGame()
  const { t, fmt, slip, slipOpen, setSlipOpen, removeTicket, clearSlip, confirmSlip, user, mode, balance, exclusion } = useStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [done, setDone] = useState<PlacedTicket[] | null>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (slipOpen && !d.open) d.showModal()
    if (!slipOpen && d.open) d.close()
  }, [slipOpen])

  const total = slip.reduce((a, b) => a + b.cost, 0)
  const anyClosed = slip.some((s) => ticketClosed(s, sec))
  const insufficient = !!user && total > balance
  const excluded = exclusion !== 'none'

  async function onConfirm() {
    setBusy(true)
    setError(false)
    const r = await confirmSlip()
    setBusy(false)
    if (r.ok) setDone(r.tickets)
    else setError(true)
  }

  function close() {
    setSlipOpen(false)
    setDone(null)
    setError(false)
  }

  return (
    <dialog
      ref={ref}
      onClose={() => {
        setSlipOpen(false)
        setDone(null)
      }}
      aria-labelledby="slip-title"
      className="m-0 mt-auto h-auto max-h-[92dvh] w-full max-w-none rounded-t-2xl border border-border bg-card p-0 text-card-foreground md:m-auto md:w-[28rem] md:rounded-2xl"
    >
      <div className="flex items-center justify-between border-b border-border p-4">
        <h2 id="slip-title" className="text-lg font-bold">
          {done ? t('slip.confirmedTitle') : t('slip.title')}
        </h2>
        <button type="button" onClick={close} aria-label={t('c.close')} className="flex size-11 items-center justify-center rounded-lg hover:bg-muted">
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <div className="max-h-[calc(92dvh-8rem)] overflow-y-auto p-4">
        {done ? (
          <div className="flex flex-col gap-4">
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
            <button type="button" onClick={close} className="min-h-12 rounded-lg bg-primary font-semibold text-primary-foreground">
              {t('slip.keep')}
            </button>
          </div>
        ) : slip.length === 0 ? (
          <div className="py-8 text-center">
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
            <dl className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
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
        <div className="flex flex-col gap-2 border-t border-border p-4">
          {error && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {t('slip.error')}
            </p>
          )}
          {insufficient && mode !== 'B' && <p className="text-sm font-semibold text-destructive">{t('slip.insufficient')}</p>}
          {excluded && <p className="text-sm font-semibold text-destructive">{t('slip.excluded')}</p>}
          {!user ? (
            <Link href={href('/compte')} onClick={close} className="flex min-h-12 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">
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
    </dialog>
  )
}
