'use client'

import { ChevronDown, Plus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { GAMES, champCombinations, combinations, isOrdered, supportsChamp, type Formula, type GameId } from '@/lib/games'
import { getMeeting, type Race } from '@/lib/mock'
import { cn } from '@/lib/utils'
import { useStore } from './store'
import { GameChoice, Silk, useGame } from './ui'
import { RunnerDetails, RunnerInfoToggle } from './runner-sheet'

export function BetBuilder({ race, onOpenPerf }: { race: Race; onOpenPerf?: (n: number) => void }) {
  const { t, tx, tenant, fmt, locale, addTicket, setSlipOpen } = useStore()
  const gameOf = useGame()
  const games = race.games.filter((g) => tenant.games.includes(g))
  const [gameId, setGameId] = useState<GameId>(games[0])
  const [formula, setFormula] = useState<Formula>('standard')
  const [picks, setPicks] = useState<number[]>([])
  const [bases, setBases] = useState<number[]>([])
  const [associes, setAssocies] = useState<number[]>([])
  const [orderedMode, setOrderedMode] = useState(false)
  const [unit, setUnit] = useState(tenant.stake.presets[0])
  const [opened, setOpened] = useState<number | null>(null)
  const [details, setDetails] = useState(false)
  const [added, setAdded] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const game = GAMES[gameId] ?? GAMES[games[0]]
  const ordered = isOrdered(game, orderedMode)
  const champAllowed = supportsChamp(game, ordered)
  const champ = formula === 'champ' && champAllowed
  const maxBases = game.k - 1
  const selectedCount = champ ? bases.length + associes.length : picks.length
  const combos = champ ? champCombinations(bases.length, associes.length, game.k) : combinations(picks.length, game.k, ordered)
  const cost = combos * unit
  const meeting = getMeeting(race.meetingId)

  useEffect(() => {
    if (!games.includes(gameId)) setGameId(games[0])
    setUnit((u) => Math.min(Math.max(u, tenant.stake.min), tenant.stake.max))
  }, [tenant.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const overMax = cost > tenant.stake.max
  const needAssoc = champ && bases.length >= 1 ? Math.max(0, game.k - bases.length - associes.length) : 0
  const valid = combos > 0 && !overMax
  const need = Math.max(0, game.k - picks.length)

  const hint = useMemo(() => {
    if (champ) return tx('fm.hintChamp', { k: game.k })
    if (ordered) return t('bet.pickExact', { k: game.k })
    return game.k === 1 ? t('bet.pickOne') : t('bet.pickMany', { k: game.k })
  }, [champ, ordered, game.k, t, tx])

  function clearSelection(withNotice: boolean) {
    const had = selectedCount > 0
    setPicks([])
    setBases([])
    setAssocies([])
    setAdded(false)
    setNotice(withNotice && had ? tx('fm.reset') : null)
  }

  function toggle(n: number) {
    setAdded(false)
    setNotice(null)
    if (picks.includes(n)) return setPicks(picks.filter((x) => x !== n))
    const limit = ordered ? game.k : game.maxPicks
    if (picks.length >= limit) return setNotice(tx('fm.maxTotal', { m: limit }))
    setPicks([...picks, n])
  }

  function toggleBase(n: number) {
    setAdded(false)
    setNotice(null)
    if (bases.includes(n)) return setBases(bases.filter((x) => x !== n))
    if (bases.length >= maxBases) return setNotice(tx('fm.maxBase', { m: maxBases }))
    if (!associes.includes(n) && selectedCount >= game.maxPicks) return setNotice(tx('fm.maxTotal', { m: game.maxPicks }))
    setAssocies(associes.filter((x) => x !== n))
    setBases([...bases, n])
  }

  function toggleAssoc(n: number) {
    setAdded(false)
    setNotice(null)
    if (associes.includes(n)) return setAssocies(associes.filter((x) => x !== n))
    if (!bases.includes(n) && selectedCount >= game.maxPicks) return setNotice(tx('fm.maxTotal', { m: game.maxPicks }))
    setBases(bases.filter((x) => x !== n))
    setAssocies([...associes, n])
  }

  function pickGame(id: GameId) {
    const next = GAMES[id]
    setGameId(id)
    if (!supportsChamp(next, isOrdered(next, orderedMode))) setFormula('standard')
    clearSelection(true)
  }

  function pickFormula(f: Formula) {
    if (f === formula) return
    setFormula(f)
    clearSelection(true)
  }

  function pickOrder(o: boolean) {
    setOrderedMode(o)
    if (o) setFormula('standard')
    clearSelection(true)
  }

  function add() {
    if (!valid) return
    const all = champ ? [...bases, ...associes] : picks
    addTicket({
      raceId: race.id,
      game: game.id,
      ordered,
      picks: all,
      ...(champ ? { formula: 'champ' as const, bases, associes } : { formula: 'standard' as const }),
      unit,
      combos,
      cost,
    })
    clearSelection(false)
    setAdded(true)
  }

  const oddsFmt = (v: number) => v.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const list = (a: number[]) => (a.length ? a.join(' · ') : tx('fm.none'))

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex min-w-0 flex-col gap-6">
        <section aria-labelledby="step1">
          <h2 id="step1" className="mb-2 font-bold">
            {t('bet.step1')}
          </h2>
          <div className="grid grid-cols-3 gap-1 sm:grid-cols-4 lg:grid-cols-6" role="radiogroup" aria-labelledby="step1">
            {games.map((g) => (
              <GameChoice key={g} game={g} selected={g === game.id} onSelect={() => pickGame(g)} />
            ))}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{t(`gd.${game.id}` as 'gd.tierce')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {game.ordered === 'both' && (
              <div className="inline-flex rounded-lg border border-border p-0.5" role="group">
                {[false, true].map((o) => (
                  <button
                    key={String(o)}
                    type="button"
                    aria-pressed={orderedMode === o}
                    onClick={() => pickOrder(o)}
                    className={cn('min-h-10 rounded-md px-3 text-sm font-semibold', orderedMode === o ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}
                  >
                    {o ? t('bet.ordered') : t('bet.unordered')}
                  </button>
                ))}
              </div>
            )}
            {game.k >= 2 && (
              <div className="flex items-center gap-2" role="group" aria-label={tx('fm.title')}>
                <span className="text-sm font-semibold">{tx('fm.title')}</span>
                <div className="inline-flex rounded-lg border border-border p-0.5">
                  {(['standard', 'champ'] as Formula[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={formula === f && (f === 'standard' || champAllowed)}
                      disabled={f === 'champ' && !champAllowed}
                      onClick={() => pickFormula(f)}
                      className={cn(
                        'min-h-10 rounded-md px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50',
                        (f === 'standard' ? !champ : champ) ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                      )}
                    >
                      {tx(f === 'standard' ? 'fm.standard' : 'fm.champ')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {game.k >= 2 && !champAllowed && <p className="mt-2 text-sm text-muted-foreground">{tx('fm.champOnlyUnordered')}</p>}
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
          <p className="text-sm text-muted-foreground">{hint}</p>
          <p className="mb-3 text-sm text-muted-foreground">{tx('fm.oddsNote')}</p>
          <p role="status" className={cn('mb-3 rounded-lg bg-muted px-3 py-2 text-sm font-semibold', !notice && 'sr-only')}>
            {notice}
          </p>
          <ul className="flex flex-col gap-2">
            {race.runners.map((r) => {
              const idx = picks.indexOf(r.n)
              const isBase = bases.includes(r.n)
              const isAssoc = associes.includes(r.n)
              const on = champ ? isBase || isAssoc : idx >= 0
              const info = (
                <>
                  <span className="flex shrink-0 flex-col items-center gap-1 sm:flex-row sm:gap-3">
                    <span className={cn('flex h-6 min-w-8 items-center justify-center rounded-md px-1 text-sm font-extrabold tabular-nums sm:size-10 sm:rounded-lg sm:text-lg', on ? 'bg-primary text-primary-foreground' : 'bg-muted')}>{r.n}</span>
                    <Silk runner={r} size={36} />
                  </span>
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
                  {r.odds != null && !r.nonRunner && (
                    <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-sm font-bold tabular-nums">
                      <span className="sr-only">{tx('fm.odds')} </span>
                      {oddsFmt(r.odds)}
                    </span>
                  )}
                  {!champ && on && ordered && <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-background">{idx + 1}</span>}
                </>
              )
              return (
                <li
                  key={r.n}
                  className={cn(
                    'overflow-hidden rounded-xl border transition-colors',
                    isBase || (!champ && on) ? 'border-primary bg-accent' : isAssoc ? 'border-primary/60 bg-accent/50' : 'border-border bg-card',
                    r.nonRunner && 'opacity-50',
                  )}
                >
                  <div className="flex items-stretch">
                    {champ ? (
                      <div className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 p-2">{info}</div>
                    ) : (
                      <button
                        type="button"
                        disabled={r.nonRunner}
                        aria-pressed={on}
                        onClick={() => toggle(r.n)}
                        className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 p-2 text-start transition-colors hover:bg-muted/60 disabled:cursor-not-allowed"
                      >
                        {info}
                      </button>
                    )}
                    <RunnerInfoToggle runner={r} open={opened === r.n} onToggle={() => setOpened(opened === r.n ? null : r.n)} id={`rd-${r.n}`} className="my-2 me-1 self-center" />
                  </div>
                  {champ && !r.nonRunner && (
                    <div className="flex gap-2 px-2 pb-2" role="group" aria-label={r.name}>
                      <button
                        type="button"
                        aria-pressed={isBase}
                        aria-label={tx('fm.baseAria', { name: r.name })}
                        onClick={() => toggleBase(r.n)}
                        className={cn('min-h-11 flex-1 rounded-lg border text-sm font-semibold', isBase ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-muted')}
                      >
                        {tx('fm.base')}
                      </button>
                      <button
                        type="button"
                        aria-pressed={isAssoc}
                        aria-label={tx('fm.assocAria', { name: r.name })}
                        onClick={() => toggleAssoc(r.n)}
                        className={cn('min-h-11 flex-1 rounded-lg border text-sm font-semibold', isAssoc ? 'border-primary bg-primary/15 text-foreground' : 'border-border bg-card hover:bg-muted')}
                      >
                        {tx('fm.assoc')}
                      </button>
                    </div>
                  )}
                  <div className="px-3 pb-1">
                    <RunnerDetails runner={r} open={opened === r.n} id={`rd-${r.n}`} onOpenPerf={onOpenPerf} />
                  </div>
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
          <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-sm" aria-live="polite">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{tx('fm.race')}</dt>
              <dd className="text-end font-semibold">
                {race.id}
                {meeting ? ` · ${meeting.venue}` : ''}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">{tx('fm.game')}</dt>
              <dd className="text-end font-semibold">
                {gameOf(game.id).name}
                {game.k >= 2 && ` · ${ordered ? t('bet.ordered') : t('bet.unordered')}`}
              </dd>
            </div>
            {game.k >= 2 && (
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">{tx('fm.title')}</dt>
                <dd className="font-semibold">{tx(champ ? 'fm.champ' : 'fm.standard')}</dd>
              </div>
            )}
            {champ ? (
              <>
                <div className="flex justify-between gap-3">
                  <dt>{tx('fm.base')}</dt>
                  <dd className="text-end tabular-nums">{list(bases)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>{tx('fm.assocPlural')}</dt>
                  <dd className="text-end tabular-nums">{list(associes)}</dd>
                </div>
              </>
            ) : (
              <div className="flex justify-between gap-3">
                <dt>{t('bet.selected', { n: picks.length })}</dt>
                <dd className="text-end tabular-nums">{picks.length > 0 && picks.join(ordered ? ' › ' : ' · ')}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>{t('bet.combos')}</dt>
              <dd className="tabular-nums">{combos}</dd>
            </div>
            <div className="flex justify-between text-base font-bold">
              <dt>{t('bet.total')}</dt>
              <dd className="tabular-nums">{fmt(cost)}</dd>
            </div>
          </dl>
          {champ && bases.length === 0 && <p className="text-sm text-muted-foreground">{tx('fm.needBase', { m: maxBases })}</p>}
          {champ && needAssoc > 0 && <p className="text-sm text-muted-foreground">{tx('fm.needAssoc', { n: needAssoc })}</p>}
          {!champ && need > 0 && <p className="text-sm text-muted-foreground">{t('bet.pickMore', { n: need })}</p>}
          {ordered && picks.length > game.k && <p className="text-sm font-semibold text-destructive">{t('bet.tooMany')}</p>}
          {overMax && <p className="text-sm font-semibold text-destructive">{t('bet.maxCost', { max: fmt(tenant.stake.max) })}</p>}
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
