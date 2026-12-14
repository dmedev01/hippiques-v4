import type { GameFamily, GameId } from './games'
import type { Locale } from './tenants'

export interface GameImage {
  file: string
  w: number
  h: number
}

interface Entry {
  /** Tenant display name per locale. Missing = use the shared translation. */
  names?: Partial<Record<Locale, string>>
  /** Operator pill artwork. Its text is French, so it is only shown in French. */
  image?: GameImage
}

const PILL = { w: 223, h: 88 }
const PILL_SMALL = { w: 142, h: 65 }
const PILL_WIN = { w: 296, h: 100 }

/** Standard family (QN = Quinté code family): shared translations, original operator pills. */
const STANDARD: Partial<Record<GameId, Entry>> = {
  simple_gagnant: { image: { file: 'SG', ...PILL } },
  simple_place: { image: { file: 'SP', ...PILL } },
  couple_gagnant: { image: { file: 'CO', ...PILL } },
  couple_place: { image: { file: 'CPC3', ...PILL_SMALL } },
  tierce: { image: { file: 'TRC3', w: 87, h: 39 } },
  quarte: { image: { file: 'QRC3', ...PILL_SMALL } },
  quinte: { image: { file: 'QNC3', ...PILL_SMALL } },
}

/**
 * Win family (PMUC and associated themes). French names come from the operator's
 * game_name_mapping.json. English and Arabic suffixes are prototype translations to confirm.
 * Only the Win 2 pills exist as operator artwork.
 */
const WIN: Partial<Record<GameId, Entry>> = {
  simple_gagnant: { names: { fr: 'WIN 1 GAGNANT', en: 'WIN 1 WINNER', ar: 'WIN 1 فائز' } },
  simple_place: { names: { fr: 'WIN 1 PLACÉ', en: 'WIN 1 PLACE', ar: 'WIN 1 مكان' } },
  couple_gagnant: { names: { fr: 'WIN 2 GAGNANT', en: 'WIN 2 WINNER', ar: 'WIN 2 فائز' }, image: { file: 'CG', ...PILL_WIN } },
  couple_place: { names: { fr: 'WIN 2 PLACÉ', en: 'WIN 2 PLACE', ar: 'WIN 2 مكان' }, image: { file: 'CP', ...PILL_WIN } },
  couple_ordre: { names: { fr: 'WIN 2 ORDRE', en: 'WIN 2 EXACT ORDER', ar: 'WIN 2 بالترتيب' } },
  tierce: { names: { fr: 'WIN 3', en: 'WIN 3', ar: 'WIN 3' } },
  quinte: { names: { fr: 'WIN 5+', en: 'WIN 5+', ar: 'WIN 5+' } },
}

const FAMILIES: Record<GameFamily, Partial<Record<GameId, Entry>>> = { standard: STANDARD, win: WIN }

export interface GamePresentation {
  /** Tenant-specific display name, localised. */
  name: string
  /** Operator artwork to show, or null when a text label with a line icon must be used. */
  image: GameImage | null
}

/**
 * Resolves how a game is shown for a tenant family and locale.
 * Game identity (GameId) never changes; only its name and artwork do.
 * A game with no entry in the tenant family falls back to the standard family as a whole,
 * so a name and an image from different families are never mixed.
 */
export function presentGame(family: GameFamily, game: GameId, locale: Locale, sharedName: string): GamePresentation {
  const own = FAMILIES[family][game]
  const entry = own ?? STANDARD[game]
  const name = (own ? own.names?.[locale] : undefined) ?? sharedName
  const image = locale === 'fr' ? (entry?.image ?? null) : null
  return { name, image }
}
