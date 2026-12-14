'use client'

import { ChevronDown, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { GAMES, combinations, isOrdered, type GameId } from '@/lib/games'
import type { Race } from '@/lib/mock'
import { cn } from '@/lib/utils'
import { useStore } from './store'
import { GameIcon, GamePill, Silk, useGame } from './ui'
import { RunnerInfoButton } from './runner-sheet'

export function BetBuilder({ race }: { race: Race }) {
  const { t, tenant, fmt, addTicket, setSlipOpen } = useStore()
  const gameOf = useGame()
  const games = race.games.filter((g) => tenant.games.includes(g))
  const [gameId, setGameId] = useState<GameId>(games[0])
  const [picks, setPicks] = useState<number[]>([])
  const [orderedMode, setOrderedMode] = useState(false)
  const [unit, setUnit] = useState(tenant.stake.presets[0])
  const [details, setDetails] = useState(false)
  const [added, setAdded] = useState(false)

  const game = GAMES[gameId] ?? GAMES[games[0]]
  const ordered = isOrdered(game, orderedMode)
  const combos = combinations(picks.length, game.k, ordered)
  const cost = combos * unit

  useEffect(() => {
    if (!games.includes(gameId)) setGameId(games[0])
    setUnit((u) => Math.min(Math.max(u, tenant.stake.min), tenant.stake.max))
  }, [tenant.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const overMax = cost > tenant.stake.max
  const valid = combos > 0 && !overMax
  const need = Math.max(0, game.k - picks.length)

  const hint = useMemo(() => {
    if (ordered) return t('bet.pickExact', { k: game.k })
    return game.k === 1 ? t('bet.pickOne') : t('bet.pickMany', { k: game.k })
  }, [ordered, game.k, t])

  function toggle(n: number) {
    setAdded(false)
    setPicks((p) => {
      if (p.includes(n)) return p.filter((x) => x !== n)
      const limit = ordered ? game.k : game.maxPicks
      return p.length >= limit ? p : [...p, n]
    })
  }

  function pickGame(id: GameId) {
    setGameId(id)
    setPicks([])
    setAdded(false)
  }

  function add() {
    if (!valid) return
    addTicket({ raceId: race.id, game: game.id, ordered, picks, unit, combos, cost })
    setPicks([])
    setAdded(true)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col gap-6">
        <section aria-labelledby="step1">
          <h2 id="step1" className="mb-2 font-bold">
            {t('bet.step1')}
          </h2>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="step1">
            {games.map((g) => {
              const p = gameOf(g)
              return (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={g === game.id}
                  onClick={() => pickGame(g)}
                  aria-label={p.name}
                  className={cn(
                    'flex min-h-11 items-center justify-center rounded-xl border-2 px-2 py-1 text-sm font-semibold',
                    g === game.id ? 'border-primary bg-primary/10 ring-2 ring-primary/30' : 'border-border bg-card hover:bg-muted',
                  )}
                >
                  {p.image ? (
                    <GamePill image={p.image} height={36} />
                  ) : (
                    <span className="inline-flex items-center gap-2 px-2">
                      <GameIcon game={g} k={GAMES[g].k} ordered={isOrdered(GAMES[g], false)} placed={g.includes('place')} size={18} />
                      {p.name}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t(`gd.${game.id}` as 'gd.tierce')}</p>
          {game.ordered === 'both' && (
            <div className="mt-3 inline-flex rounded-lg border border-border p-0.5" role="group">
              {[false, true].map((o) => (
                <button
                  key={String(o)}
                  type="button"
                  aria-pressed={orderedMode === o}
                  onClick={() => {
                    setOrderedMode(o)
                    setPicks([])
                  }}
                  className={cn('min-h-10 rounded-md px-3 text-sm font-semibold', orderedMode === o ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
                >
                  {o ? t('bet.ordered') : t('bet.unordered')}
                </button>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="step2">
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 id="step2" className="font-bold">
              {t('bet.step2')}
            </h2>
            <button type="button" onClick={() => setDetails((d) => !d)} aria-expanded={details} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary">
              {details ? t('bet.collapse') : t('bet.expand')}
              <ChevronDown className={cn('size-4 transition-transform', details && 'rotate-180')} aria-hidden />
            </button>
          </div>
          <p className="mb-3 text-sm text-muted-foreground">{hint}</p>
          <ul className="flex flex-col gap-2">
            {race.runners.map((r) => {
              const idx = picks.indexOf(r.n)
              const on = idx >= 0
              return (
                <li key={r.n} className="flex items-stretch gap-1">
                  <button
                    type="button"
                    disabled={r.nonRunner}
                    aria-pressed={on}
                    onClick={() => toggle(r.n)}
                    className={cn(
                      'flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-xl border p-2 text-start transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                      on ? 'border-primary bg-accent' : 'border-border bg-card hover:bg-muted',
                    )}
                  >
                    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg text-lg font-extrabold tabular-nums', on ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                      {r.n}
                    </span>
                    <Silk runner={r} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {r.name}
                        {r.nonRunner && <span className="ms-2 text-sm font-medium text-destructive">{t('race.nonRunner')}</span>}
                      </span>
                      <span className="block truncate text-sm text-muted-foreground">
                        {t('race.jockey')}: {r.jockey} · {t('race.form')}: <span className="font-mono">{r.form}</span>
                      </span>
                      {details && (
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {t('race.trainer')}: {r.trainer} · {t('race.age')} {r.age} · {r.weight} kg · {t('race.record')} {r.wins}/{r.runs}
                        </span>
                      )}
                    </span>
                    {on && ordered && <span className="flex size-7 items-center justify-center rounded-full bg-gold text-sm font-bold text-background">{idx + 1}</span>}
                  </button>
                  <RunnerInfoButton runner={r} race={race} className="self-center" />
                </li>
              )
            })}
          </ul>
        </section>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <section aria-labelledby="step3" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4">
          <h2 id="step3" className="font-bold">
            {t('bet.step3')}
          </h2>
          <div>
            <p className="mb-2 text-sm font-semibold">{t('bet.unit')}</p>
            <div className="flex flex-wrap gap-2">
              {tenant.stake.presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={unit === p}
                  onClick={() => setUnit(p)}
                  className={cn('min-h-11 rounded-lg border px-3 text-sm font-semibold tabular-nums', unit === p ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-muted')}
                >
                  {fmt(p)}
                </button>
              ))}
            </div>
            <label className="mt-3 flex flex-col gap-1 text-sm">
              <span className="sr-only">{t('bet.unit')}</span>
              <input
                type="number"
                inputMode="numeric"
                min={tenant.stake.min}
                max={tenant.stake.max}
                step={tenant.stake.step}
                value={unit}
                onChange={(e) => setUnit(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-11 rounded-lg border border-input bg-background px-3 tabular-nums"
              />
            </label>
          </div>
          <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between">
              <dt>{t('bet.selected', { n: picks.length })}</dt>
              <dd>{picks.length > 0 && picks.join(ordered ? ' › ' : ' · ')}</dd>
            </div>
            <div className="flex justify-between">
              <dt>{t('bet.combos')}</dt>
              <dd className="tabular-nums">{combos}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>{t('bet.total')}</dt>
              <dd className="tabular-nums">{fmt(cost)}</dd>
            </div>
          </dl>
          {need > 0 && <p className="text-sm text-muted-foreground">{t('bet.pickMore', { n: need })}</p>}
          {ordered && picks.length > game.k && <p className="text-sm font-semibold text-destructive">{t('bet.tooMany')}</p>}
          {overMax && <p className="text-sm font-semibold text-destructive">{t('bet.maxCost', { max: fmt(tenant.stake.max) })}</p>}
          <p className="text-xs text-muted-foreground">{t('bet.noFees')}</p>
          <button
            type="button"
            disabled={!valid}
            onClick={add}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="size-5" aria-hidden />
            {t('bet.add')}
          </button>
          {added && (
            <button type="button" onClick={() => setSlipOpen(true)} className="min-h-11 text-sm font-semibold text-primary underline-offset-4 hover:underline" role="status">
              {t('slip.view')}
            </button>
          )}
        </section>
      </aside>
    </div>
  )
}
