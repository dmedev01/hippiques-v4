import type { GameFamily, GameId } from './games'

export type TenantId = 'neutral' | 'pmuc' | 'lonaci' | 'lonani' | 'lonagui' | 'sonal'
export type Locale = 'en' | 'fr' | 'ar'

export interface Tenant {
  id: TenantId
  name: string
  /** Public domains, for documentation only. */
  domains: string[]
  currency: string
  defaultLocale: Locale
  minAge: number
  jurisdiction: string
  helpline: string
  startBalance: number
  stake: { min: number; step: number; max: number; presets: number[] }
  games: GameId[]
  /** Which game naming and artwork family this tenant uses. */
  gameFamily: GameFamily
  features: { predictions: boolean; pools: boolean; promos: boolean }
  /** Optional tenant-specific menu items; extra items collapse into the More menu. */
  extraNav?: { href: string; label: string }[]
  /** Hue of the provisional brand colour. Replace with logo-derived tokens once logos are supplied. */
  brandHue: number
  /** Official logo, rendered untouched. */
  logo: { src: string; w: number; h: number; onDark?: boolean; lightChip?: boolean } | null
  /** Facts below this line are prototype assumptions to confirm with each operator. */
  assumed: ('currency' | 'minAge' | 'games' | 'locale' | 'brand')[]
}

const FULL: GameId[] = ['simple_gagnant', 'simple_place', 'couple_gagnant', 'couple_place', 'couple_ordre', 'tierce', 'quarte', 'quinte']

export const TENANTS: Record<TenantId, Tenant> = {
  neutral: {
    id: 'neutral',
    name: 'Flexbet',
    domains: [],
    currency: 'XOF',
    defaultLocale: 'fr',
    minAge: 21,
    jurisdiction: 'Demo',
    helpline: '+000 00 00 00 00',
    startBalance: 25000,
    stake: { min: 100, step: 100, max: 100000, presets: [100, 200, 500, 1000] },
    games: FULL,
    gameFamily: 'standard',
    features: { predictions: true, pools: true, promos: true },
    brandHue: 8,
    logo: { src: '/logos/flexbet.png', w: 2362, h: 591, lightChip: true },
    assumed: [],
  },
  pmuc: {
    id: 'pmuc',
    name: 'PMUC',
    domains: ['pmuc.cm', 'betsporter.cm'],
    currency: 'XAF',
    defaultLocale: 'fr',
    minAge: 21,
    jurisdiction: 'Cameroon',
    helpline: '+000 00 00 00 01',
    startBalance: 25000,
    stake: { min: 100, step: 100, max: 100000, presets: [100, 200, 500, 1000] },
    games: FULL,
    gameFamily: 'win',
    features: { predictions: true, pools: true, promos: true },
    brandHue: 5,
    logo: { src: '/logos/pmuc.png', w: 217, h: 111 },
    assumed: ['currency', 'games', 'brand'],
  },
  lonaci: {
    id: 'lonaci',
    name: 'LONACI',
    domains: ['pmu.lonacionline.net'],
    currency: 'XOF',
    defaultLocale: 'fr',
    minAge: 18,
    jurisdiction: "Côte d'Ivoire",
    helpline: '+000 00 00 00 02',
    startBalance: 25000,
    stake: { min: 100, step: 100, max: 100000, presets: [100, 200, 500, 1000] },
    games: FULL,
    gameFamily: 'standard',
    features: { predictions: true, pools: true, promos: true },
    brandHue: 150,
    logo: { src: '/logos/lonaci.png', w: 250, h: 167, lightChip: true },
    assumed: ['minAge', 'games', 'brand'],
  },
  lonani: {
    id: 'lonani',
    name: 'LONANI',
    domains: [],
    currency: 'XOF',
    defaultLocale: 'fr',
    minAge: 18,
    jurisdiction: 'Niger',
    helpline: '+000 00 00 00 03',
    startBalance: 25000,
    stake: { min: 100, step: 100, max: 100000, presets: [100, 200, 500, 1000] },
    games: ['simple_gagnant', 'simple_place', 'couple_gagnant', 'couple_place', 'couple_ordre', 'tierce'],
    gameFamily: 'standard',
    features: { predictions: true, pools: false, promos: true },
    brandHue: 150,
    logo: { src: '/logos/lonani.png', w: 1080, h: 1080, lightChip: true },
    assumed: ['currency', 'minAge', 'games', 'brand'],
  },
  lonagui: {
    id: 'lonagui',
    name: 'LONAGUI',
    domains: [],
    currency: 'GNF',
    defaultLocale: 'fr',
    minAge: 18,
    jurisdiction: 'Guinea',
    helpline: '+000 00 00 00 05',
    startBalance: 25000,
    stake: { min: 100, step: 100, max: 100000, presets: [100, 200, 500, 1000] },
    games: ['simple_gagnant', 'simple_place', 'couple_gagnant', 'couple_place', 'couple_ordre', 'tierce'],
    gameFamily: 'standard',
    features: { predictions: true, pools: false, promos: true },
    brandHue: 145,
    logo: { src: '/logos/lonagui.png', w: 424, h: 286 },
    assumed: ['currency', 'minAge', 'games', 'brand'],
  },
  sonal: {
    id: 'sonal',
    name: 'SONAL',
    domains: ['test.sonal.flexbet-software.com (staging)'],
    currency: 'XOF',
    defaultLocale: 'en',
    minAge: 18,
    jurisdiction: 'Staging',
    helpline: '+000 00 00 00 04',
    startBalance: 25000,
    stake: { min: 100, step: 100, max: 100000, presets: [100, 200, 500, 1000] },
    games: ['simple_gagnant', 'simple_place', 'couple_gagnant', 'couple_place', 'tierce', 'quarte'],
    gameFamily: 'standard',
    features: { predictions: true, pools: true, promos: true },
    brandHue: 260,
    logo: { src: '/logos/sonal.webp', w: 415, h: 150, onDark: true },
    assumed: ['currency', 'minAge', 'games', 'brand'],
  },
}
