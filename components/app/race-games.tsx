'use client'

import type { GameId } from '@/lib/games'
import type { Race } from '@/lib/mock'
import { useStore } from './store'
import { GameLogo, useGame } from './ui'

/** Multi-horse games, in display order. Win and place singles are offered on every race, so they are not repeated. */
const FEATURED: GameId[] = ['couple_ordre', 'tierce', 'quarte', 'quinte']

/**
 * Game indicators derived from the race's own game configuration, filtered by what the tenant sells.
 * The top game (Quinté / WIN 5+) is highlighted; names follow the tenant's game family.
 */
export function RaceGames({ race }: { race: Race }) {
  const { tenant, tx } = useStore()
  const gameOf = useGame()
  const games = FEATURED.filter((g) => race.games.includes(g) && tenant.games.includes(g))
  if (games.length === 0) return null
  const hasQuinte = games.includes('quinte')
  return (
    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
      {hasQuinte && (
        <span className="rounded bg-gold/20 px-1 text-[0.6875rem] leading-4 font-bold uppercase text-foreground" title={tx('race.quinte')}>
          {gameOf('quinte').name}
        </span>
      )}
      {games
        .filter((g) => g !== 'quinte')
        .map((g) => (
          <span key={g} className="w-12" title={gameOf(g).name}>
            <GameLogo game={g} height={16} showName={false} />
          </span>
        ))}
    </span>
  )
}
