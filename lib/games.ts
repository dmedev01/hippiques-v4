export type GameId =
  | 'simple_gagnant'
  | 'simple_place'
  | 'couple_gagnant'
  | 'couple_place'
  | 'couple_ordre'
  | 'tierce'
  | 'quarte'
  | 'quinte'

/** Naming family a tenant uses: 'win' = Win 1/2/3/5 (PMUC), 'standard' = Quinté (QN) code family. */
export type GameFamily = 'standard' | 'win'

export interface GameDef {
  id: GameId
  /** number of horses that must be found */
  k: number
  /** true = always ordered, false = never, 'both' = player chooses */
  ordered: boolean | 'both'
  /** max horses a player may tick (unordered "champ réduit") */
  maxPicks: number
}

export const GAMES: Record<GameId, GameDef> = {
  simple_gagnant: { id: 'simple_gagnant', k: 1, ordered: false, maxPicks: 6 },
  simple_place: { id: 'simple_place', k: 1, ordered: false, maxPicks: 6 },
  couple_gagnant: { id: 'couple_gagnant', k: 2, ordered: false, maxPicks: 8 },
  couple_place: { id: 'couple_place', k: 2, ordered: false, maxPicks: 8 },
  couple_ordre: { id: 'couple_ordre', k: 2, ordered: true, maxPicks: 2 },
  tierce: { id: 'tierce', k: 3, ordered: 'both', maxPicks: 8 },
  quarte: { id: 'quarte', k: 4, ordered: 'both', maxPicks: 8 },
  quinte: { id: 'quinte', k: 5, ordered: 'both', maxPicks: 9 },
}

export function choose(n: number, k: number) {
  if (k > n) return 0
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return Math.round(r)
}

/** Number of combinations a selection buys. Ordered bets require exactly k horses. */
export function combinations(n: number, k: number, ordered: boolean) {
  if (n < k) return 0
  if (ordered) return n === k ? 1 : 0
  return choose(n, k)
}

export function isOrdered(game: GameDef, orderedMode: boolean) {
  return game.ordered === 'both' ? orderedMode : game.ordered
}

export type Formula = 'standard' | 'champ'

/** Champ (Base + Associés) applies to unordered games that find at least two horses. */
export function supportsChamp(game: GameDef, ordered: boolean) {
  return !ordered && game.k >= 2
}

/** Champ: every Base horse is in each combination; the remaining k - b places come from the Associés. */
export function champCombinations(bases: number, associes: number, k: number) {
  if (bases < 1 || bases > k - 1) return 0
  return choose(associes, k - bases)
}
