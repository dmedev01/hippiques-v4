'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react'
import { GAMES, type GameId } from '@/lib/games'
import { hasDeadHeat } from '@/lib/arrival'
import { POOLS, PROMOS, RACES } from '@/lib/mock'
import { shortDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useHref, useStore } from './store'
import { Rapports } from './race-view'
import { ArrivalSummary, DeadHeatBadge } from './arrival-summary'
import { ArrivalPanel } from './race-tabs'
import { Collapse } from './disclosure'
import { PageHeading, RaceNumber, StateBlock, useGame } from './ui'

function ResultItem({ race, defaultOpen }: { race: (typeof RACES)[number]; defaultOpen: boolean }) {
  const { tx } = useStore()
  const href = useHref()
  const [open, setOpen] = useState(defaultOpen)
  const [seen, setSeen] = useState(defaultOpen)
  const [game, setGame] = useState<GameId | null>(null)
  const id = `res-${race.id}`
  const nr = race.runners.filter((x) => x.nonRunner).length
  return (
    <li className="rounded-2xl border border-border bg-card">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setOpen((o) => !o)
            setSeen(true)
          }}
          className="flex min-h-14 w-full flex-col gap-2 p-3 text-start"
        >
          <span className="flex w-full items-center gap-2.5">
            <RaceNumber race={race} />
            <span className="min-w-0 flex-1 truncate font-bold">{race.name}</span>
            <span className="text-sm text-muted-foreground tabular-nums">{race.time}</span>
            <ChevronDown className={cn('size-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')} aria-hidden />
          </span>
          {race.arrival ? (
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <ArrivalSummary race={race} />
              {hasDeadHeat(race) && <DeadHeatBadge />}
            </span>
          ) : (
            <span className="text-sm font-semibold text-muted-foreground">{tx('arr.pending')}</span>
          )}
          {nr > 0 && <span className="sr-only">{tx('res.nrShort')}: {nr}</span>}
        </button>
      </h2>
      <Collapse open={open} id={id}>
        <div className="flex flex-col gap-5 border-t border-border p-3">
          {seen && (
            <>
              <ArrivalPanel race={race} status={race.status} embedded />
              {race.rapports && <Rapports race={race} picked={game} onPick={setGame} />}
              <Link href={href(`/course/${race.id}`)} className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-semibold text-primary hover:underline">
                {tx('res.openRace')}
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
              </Link>
            </>
          )}
        </div>
      </Collapse>
    </li>
  )
}

export function ResultsPage() {
  const { t } = useStore()
  const done = RACES.filter((r) => r.status === 'finished')
  return (
    <>
      <PageHeading title={t('res.title')} />
      {done.length === 0 ? (
        <StateBlock kind="empty" title={t('res.empty')} text={t('state.emptyTitle')} />
      ) : (
        <ul className="flex flex-col gap-3">
          {done.map((r, i) => (
            <ResultItem key={r.id} race={r} defaultOpen={i === 0} />
          ))}
        </ul>
      )}
    </>
  )
}

export function PredictionsPage() {
  const { t } = useStore()
  const href = useHref()
  const upcoming = RACES.filter((r) => r.status === 'open')
  const name = (race: (typeof RACES)[number], n: number) => race.runners.find((x) => x.n === n)?.name
  return (
    <>
      <PageHeading title={t('pred.title')} />
      <ul className="grid gap-4 md:grid-cols-2">
        {upcoming.map((r) => (
          <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
            <Link href={href(`/course/${r.id}`)} className="flex min-h-11 items-center gap-3">
              <RaceNumber race={r} />
              <span className="font-bold">{r.name}</span>
            </Link>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">{t('pred.base')}</p>
              <p className="font-semibold">{r.tip.base.map((n) => `${n} ${name(r, n)}`).join(' · ')}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-muted-foreground">{t('pred.outsiders')}</p>
              <p>{r.tip.outsiders.map((n) => `${n} ${name(r, n)}`).join(' · ')}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{t('pred.comment')}:</span> {r.tip.note}
            </p>
            <p className="text-sm font-semibold">
              {t('pred.confidence')}: {t(`pred.${r.tip.confidence}` as 'pred.low')}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}

export function GuidePage() {
  const { t, tenant } = useStore()
  const gameOf = useGame()
  return (
    <>
      <PageHeading title={t('guide.title')} />
      <h2 className="mb-3 text-xl font-bold">{t('guide.types')}</h2>
      <ul className="grid gap-3 md:grid-cols-2">
        {tenant.games.map((g) => {
          const def = GAMES[g]
          return (
            <li key={g} className="rounded-2xl border border-border bg-card p-4">
              <h3 className="font-bold">{gameOf(g).name}</h3>
              <p className="mt-1 text-muted-foreground">{t(`gd.${g}` as 'gd.tierce')}</p>
              <p className="mt-2 text-sm font-semibold">
                {t('guide.pick', { k: def.k })} ·{' '}
                {def.ordered === 'both' ? `${t('bet.ordered')} / ${t('bet.unordered')}` : def.ordered ? t('guide.ordered') : t('guide.any')}
              </p>
            </li>
          )
        })}
      </ul>
      <p className="mt-6 rounded-xl bg-accent p-4 text-accent-foreground">{t('guide.pari')}</p>
    </>
  )
}

export function PromosPage() {
  const { t, tenant, locale, fmt } = useStore()
  return (
    <>
      <PageHeading title={t('promo.title')} />
      {tenant.features.promos && (
        <section aria-labelledby="offers" className="mb-8">
          <h2 id="offers" className="mb-3 text-xl font-bold">
            {t('promo.offers')}
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {PROMOS.map((p) => (
              <li key={p.id} className="rounded-2xl border border-border bg-card p-4">
                <h3 className="font-bold">{p.title[locale]}</h3>
                <p className="mt-1 text-muted-foreground">{p.text[locale]}</p>
                <p className="mt-2 text-sm">
                  {t('promo.until', { date: shortDateTime(p.until, locale).split(',')[0] })} · <span className="underline">{t('promo.terms')}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="pools">
        <h2 id="pools" className="mb-3 text-xl font-bold">
          {t('promo.pools')}
        </h2>
        {tenant.features.pools ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {POOLS.map((p) => (
              <li key={p.id} className="rounded-2xl border border-border bg-card p-4">
                <h3 className="font-bold">{p.name[locale]}</h3>
                <p className="mt-1 text-3xl font-extrabold tabular-nums text-gold">{fmt(p.amount)}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('promo.carried', { n: p.carried })}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <StateBlock kind="empty" title={t('promo.none')} text={t('promo.placeholder')} />
        )}
      </section>
    </>
  )
}

export function AccountPage() {
  const gameOf = useGame()
  const { t, tenant, user, mode, login, logout, balance, fmt, deposit, withdraw, placed, txs, depositLimit, setDepositLimit, exclusion, setExclusion, locale } = useStore()
  const [tab, setTab] = useState<'wallet' | 'tickets' | 'tx' | 'limits'>('wallet')
  const [view, setView] = useState<'login' | 'register' | 'forgot' | 'verify'>('login')
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('view') === 'register') setView('register')
  }, [])
  const [amount, setAmount] = useState(1000)
  const [msg, setMsg] = useState('')
  const [dob, setDob] = useState('')
  const [consent, setConsent] = useState(false)
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const input = 'min-h-12 w-full rounded-lg border border-input bg-background px-3'

  if (mode === 'B' && !user)
    return (
      <>
        <PageHeading title={t('acc.external')} intro={t('acc.externalText')} />
        <button type="button" onClick={() => login('operator-user')} className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-5 font-semibold text-primary-foreground">
          <ExternalLink className="size-4" aria-hidden />
          {t('acc.openExternal')}
        </button>
      </>
    )

  if (!user) {
    const ageOk = (() => {
      if (!dob) return false
      const d = new Date(dob)
      const now = new Date()
      let age = now.getFullYear() - d.getFullYear()
      if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) age -= 1
      return age >= tenant.minAge
    })()
    return (
      <div className="mx-auto max-w-md">
        <PageHeading title={view === 'register' ? t('acc.register') : view === 'forgot' ? t('acc.forgot') : view === 'verify' ? t('acc.verify') : t('acc.login')} />
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setMsg('')
            if (view === 'login') login(phone || 'demo-player')
            else if (view === 'register') {
              if (!ageOk) return setMsg(t('acc.ageError', { age: tenant.minAge }))
              setView('verify')
            } else if (view === 'verify') {
              if (code !== '123456') return setMsg(t('acc.verifyError'))
              login(phone || 'new-player')
            } else setMsg(t('acc.resetSent'))
          }}
        >
          {view === 'verify' ? (
            <label className="flex flex-col gap-1.5 font-semibold">
              {t('acc.verify')}
              <input className={input} inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="one-time-code" />
            </label>
          ) : (
            <>
              <label className="flex flex-col gap-1.5 font-semibold">
                {t('acc.phone')}
                <input className={input} type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
              </label>
              {view === 'register' && (
                <>
                  <label className="flex flex-col gap-1.5 font-semibold">
                    {t('acc.email')}
                    <input className={input} type="email" autoComplete="email" dir="ltr" />
                  </label>
                  <label className="flex flex-col gap-1.5 font-semibold">
                    {t('acc.dob')}
                    <input className={input} type="date" value={dob} onChange={(e) => setDob(e.target.value)} required />
                  </label>
                </>
              )}
              {view !== 'forgot' && (
                <label className="flex flex-col gap-1.5 font-semibold">
                  {t('acc.password')}
                  <input className={input} type="password" autoComplete={view === 'register' ? 'new-password' : 'current-password'} />
                </label>
              )}
              {view === 'register' && (
                <label className="flex items-start gap-3 text-sm">
                  <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 accent-[var(--primary)]" />
                  {t('acc.consent', { age: tenant.minAge })}
                </label>
              )}
            </>
          )}
          {msg && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {msg}
            </p>
          )}
          <button className="min-h-12 rounded-lg bg-primary font-semibold text-primary-foreground">
            {view === 'register' ? t('acc.register') : view === 'verify' ? t('acc.verifyBtn') : view === 'forgot' ? t('acc.sendReset') : t('acc.login')}
          </button>
          <div className="flex flex-wrap justify-between text-sm">
            {view !== 'login' && (
              <button type="button" onClick={() => setView('login')} className="min-h-11 font-semibold underline-offset-4 hover:underline">
                {t('acc.login')}
              </button>
            )}
            {view === 'login' && (
              <>
                <button type="button" onClick={() => setView('register')} className="min-h-11 font-semibold underline-offset-4 hover:underline">
                  {t('acc.register')}
                </button>
                <button type="button" onClick={() => setView('forgot')} className="min-h-11 underline-offset-4 hover:underline">
                  {t('acc.forgot')}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    )
  }

  const tabs = [
    ['wallet', t('acc.wallet')],
    ['tickets', t('acc.tickets')],
    ['tx', t('acc.transactions')],
    ['limits', t('acc.limits')],
  ] as const

  return (
    <>
      <PageHeading title={t('acc.title')} intro={mode === 'C' ? t('acc.hostText') : undefined} />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-primary p-5 text-primary-foreground">
        <div>
          <p className="text-sm opacity-90">{t('c.balance')}</p>
          <p className="text-3xl font-extrabold tabular-nums">{fmt(balance)}</p>
        </div>
        {mode === 'A' && (
          <button type="button" onClick={logout} className="min-h-11 rounded-lg bg-background/15 px-4 text-sm font-semibold">
            {t('c.logout')}
          </button>
        )}
      </div>
      <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cn('min-h-11 shrink-0 border-b-2 px-4 font-semibold', tab === id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground')}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'wallet' && (
        <div className="flex max-w-md flex-col gap-4">
          <label className="flex flex-col gap-1.5 font-semibold">
            {t('acc.amount')}
            <input className={input} type="number" inputMode="numeric" min={100} step={100} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} />
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setMsg(deposit(amount) === 'limit' ? t('acc.limitReached') : '')} className="min-h-12 flex-1 rounded-lg bg-primary font-semibold text-primary-foreground">
              {t('acc.deposit')}
            </button>
            <button type="button" onClick={() => setMsg(withdraw(amount) === 'insufficient' ? t('acc.insufficient') : '')} className="min-h-12 flex-1 rounded-lg border border-border font-semibold">
              {t('acc.withdraw')}
            </button>
          </div>
          {msg && (
            <p role="alert" className="text-sm font-semibold text-destructive">
              {msg}
            </p>
          )}
        </div>
      )}
      {tab === 'tickets' &&
        (placed.length === 0 ? (
          <StateBlock kind="empty" title={t('acc.noTickets')} text={t('slip.emptyText')} />
        ) : (
          <ul className="flex flex-col gap-2">
            {placed.map((p) => (
              <li key={p.id} className="rounded-xl border border-border bg-card p-3">
                <p className="font-mono text-sm font-bold">{p.ref}</p>
                <p className="text-sm">
                  {gameOf(p.game).name} · {p.raceId} · {p.picks.join(p.ordered ? ' › ' : ' · ')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {fmt(p.cost)} · {t('acc.pending')} · {shortDateTime(p.placedAt, locale)}
                </p>
              </li>
            ))}
          </ul>
        ))}
      {tab === 'tx' &&
        (txs.length === 0 ? (
          <StateBlock kind="empty" title={t('acc.noTx')} text={t('state.emptyTitle')} />
        ) : (
          <ul className="flex flex-col gap-2">
            {txs.map((x) => (
              <li key={x.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-3">
                <span>
                  <span className="block font-semibold capitalize">{x.label}</span>
                  <span className="text-sm text-muted-foreground">{shortDateTime(x.at, locale)}</span>
                </span>
                <span className={cn('font-bold tabular-nums', x.amount < 0 ? 'text-destructive' : 'text-primary')}>{fmt(x.amount)}</span>
              </li>
            ))}
          </ul>
        ))}
      {tab === 'limits' && (
        <div className="flex max-w-md flex-col gap-4">
          <label className="flex flex-col gap-1.5 font-semibold">
            {t('acc.depositLimit')}
            <select
              className={input}
              value={depositLimit ?? ''}
              onChange={(e) => {
                setDepositLimit(e.target.value ? Number(e.target.value) : null)
                setMsg(t('acc.saved'))
              }}
            >
              <option value="">{t('acc.noLimit')}</option>
              {[5000, 10000, 50000].map((v) => (
                <option key={v} value={v}>
                  {fmt(v)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 font-semibold">
            {t('acc.selfExclude')}
            <select
              className={input}
              value={exclusion}
              onChange={(e) => {
                setExclusion(e.target.value as typeof exclusion)
                setMsg(t('acc.saved'))
              }}
            >
              {(['none', 'h24', 'd7', 'd30', 'perm'] as const).map((v) => (
                <option key={v} value={v}>
                  {t(v === 'none' ? 'acc.none' : v === 'h24' ? 'acc.h24' : v === 'd7' ? 'acc.d7' : v === 'd30' ? 'acc.d30' : 'acc.perm')}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-muted-foreground">{t('acc.cancelledNote')}</p>
          {msg && (
            <p role="status" className="text-sm font-semibold text-primary">
              {msg}
            </p>
          )}
        </div>
      )}
    </>
  )
}
