import type { Race } from './mock'

export interface ArrivalEntry {
  n: number
  /** index in the official list (used to read time and gap) */
  idx: number
  /** official finishing position as published; equal for a dead heat */
  rank: number
  tied: boolean
}

/** Reads the official order as published. Ranks are never recalculated. */
export function arrivalEntries(race: Race): ArrivalEntry[] {
  const arrival = race.arrival ?? []
  const ranks = arrival.map((_, i) => race.arrivalRanks?.[i] ?? i + 1)
  return arrival.map((n, idx) => ({ n, idx, rank: ranks[idx], tied: ranks.filter((r) => r === ranks[idx]).length > 1 }))
}

export const hasDeadHeat = (race: Race) => arrivalEntries(race).some((e) => e.tied)
