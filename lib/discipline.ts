import type { Key } from './i18n'

/** Canonical race discipline codes. `trot` is the broad classification used when the source does not say harness or mounted. */
export const DISCIPLINES = ['flat', 'trot', 'harness', 'mounted', 'hurdles', 'steeplechase'] as const
export type DisciplineCode = (typeof DISCIPLINES)[number]
export type DisciplineKey = DisciplineCode | 'unknown'

const LABEL_KEYS: Record<DisciplineKey, Key> = {
  flat: 'race.flat',
  trot: 'race.trot',
  harness: 'race.harness',
  mounted: 'race.mounted',
  hurdles: 'race.hurdles',
  steeplechase: 'race.steeplechase',
  unknown: 'race.unknown',
}

/** Unknown or missing codes fall back to a neutral label; a broad code is never upgraded to a specific one. */
export function normalizeDiscipline(code?: string | null): DisciplineKey {
  return (DISCIPLINES as readonly string[]).includes(code ?? '') ? (code as DisciplineCode) : 'unknown'
}

export function disciplineLabelKey(code?: string | null): Key {
  return LABEL_KEYS[normalizeDiscipline(code)]
}
