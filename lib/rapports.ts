import type { GameId } from './games'
import type { Race } from './mock'

export type WinCategory = 'win' | 'place' | 'order' | 'disorder'

export interface RapportRow {
  category: WinCategory
  /** runner numbers; read in finishing order when category is "order" */
  combo: number[]
  /** official dividend as a multiple of the reference stake */
  mult: number
}

/** Reference stake each published dividend is expressed against. Per-game overrides go here when V3 defines them. */
const GAME_STAKE: Partial<Record<GameId, number>> = {}
export const referenceStake = (game: GameId, base: number) => GAME_STAKE[game] ?? base

/** Maps published dividends to their winning category and combination, from the official arrival. */
export function rapportRows(race: Race, game: GameId): RapportRow[] {
  const v = race.rapports?.[game]
  const a = race.arrival
  if (!v || !a) return []
  const rows: RapportRow[] = []
  const add = (category: WinCategory, combo: number[], i: number) => {
    if (v[i] !== undefined && combo.every((n) => n !== undefined)) rows.push({ category, combo, mult: v[i] })
  }
  switch (game) {
    case 'simple_gagnant':
      add('win', [a[0]], 0)
      break
    case 'simple_place':
      ;[0, 1, 2].forEach((i) => add('place', [a[i]], i))
      break
    case 'couple_gagnant':
      add('win', [a[0], a[1]], 0)
      break
    case 'couple_place':
      add('place', [a[0], a[1]], 0)
      add('place', [a[0], a[2]], 1)
      add('place', [a[1], a[2]], 2)
      break
    case 'couple_ordre':
      add('order', [a[0], a[1]], 0)
      break
    case 'tierce':
    case 'quarte':
    case 'quinte': {
      const k = game === 'tierce' ? 3 : game === 'quarte' ? 4 : 5
      const combo = a.slice(0, k)
      add('order', combo, 0)
      add('disorder', [...combo].sort((x, y) => x - y), 1)
      break
    }
  }
  return rows
}
