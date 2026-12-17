import type { GameId } from './games'

export type Discipline = import('./discipline').DisciplineCode
export type RaceStatus = 'open' | 'suspended' | 'finished' | 'cancelled'

export interface Runner {
  n: number
  name: string
  jockey: string
  trainer: string
  form: string
  age: number
  weight: number
  wins: number
  runs: number
  silk: [string, string]
  /** official silk image (PMU racing data); the drawn silk is the fallback */
  silkUrl?: string
  nonRunner?: boolean
  /** Indicative win odds (cote). Prototype values are mocked; production reads the pari-mutuel feed. */
  odds?: number
  /** Corde (stall/draw). Only set for races where a draw applies (flat). */
  draw?: number
  sex?: 'male' | 'female' | 'gelding'
  blinkers?: 'yes' | 'australian' | 'none'
  /** Career earnings and owner: shown only when the feed provides them. */
  earnings?: number
  owner?: string
}

export interface Race {
  id: string
  meetingId: string
  num: number
  name: string
  time: string
  /** minutes from page load until the off (negative = already run) */
  inMin: number
  discipline: Discipline
  distance: number
  /** prize money, in thousands of the tenant's base currency units (display only) */
  prize: number
  status: RaceStatus
  runners: Runner[]
  games: GameId[]
  arrival?: number[]
  /** Official finishing position for each entry of `arrival` (same order). Equal values are a dead heat (ex aequo). Absent means 1..n. */
  arrivalRanks?: number[]
  /** Race is finished but the official result has not been published yet. */
  resultPending?: boolean
  /** Official finishing time (seconds) and margin to the horse ahead (lengths), aligned with `arrival`. Prototype values are mocked. */
  result?: { time: number; gap: number }[]
  /** dividend multiples per base unit stake, by game */
  rapports?: Partial<Record<GameId, number[]>>
  /** Post-race editorial analysis. Shown in the Arrivée tab only when published. */
  analysis?: { text: string; updatedAt: string }
  /** Runner numbers disqualified after the finish (still listed in `arrival`). */
  disqualified?: number[]
  /** Time the confirmed dividends were published (HH:mm). */
  rapportsAt?: string
  tip: {
    base: number[]
    outsiders: number[]
    confidence: 'low' | 'medium' | 'high'
    note: string
    updatedAt?: string
    /** Who produced the selection above. Never shown unless provided by the data feed. */
    source?: TipSource
    /** Additional selections from other sources for the same race. */
    others?: (TipSource & { base: number[]; outsiders: number[]; note?: string })[]
    /** Per-runner editorial rating (1 to 5) with a short note; shown only when published. */
    ratings?: { n: number; hearts: number; note: string }[]
  }
}

export interface TipSource {
  kind: 'operator' | 'partner' | 'editorial'
  name: string
  /** Optional logo URL supplied by the source. */
  logo?: string
  /** Link to the original publication. */
  url?: string
  updatedAt?: string
}

export interface Meeting {
  id: string
  venue: string
  country: string
  going: string
  /** Mock forecast for the venue and meeting date. Production: venue-coordinate weather API (see components/app/weather.tsx). */
  weather: { kind: 'sun' | 'partly' | 'cloud' | 'rain'; temp: number; rain?: number }
  raceIds: string[]
}

const HORSES = [
  'Éclat du Nord', 'Jolie Savane', 'Ravel', "Tempête d'Or", 'Orion Bay', 'Kora', 'Salam', 'Baobab',
  'Vent de Sable', 'Lune Rousse', 'Fidèle', 'Mirage', 'Safran', 'Tamtam', 'Nile Runner', 'Cap Vert',
  'Dune', 'Harmattan', 'Zéphyr', 'Griot',
]
const JOCKEYS = ['A. Moreau', 'K. Diallo', 'S. Benali', 'J. Martin', 'L. Traoré', 'M. Haddad', 'P. Girard', 'Y. Koné', 'T. Lemaire', 'R. Camara']
const TRAINERS = ['F. Durand', 'N. Sow', 'H. Mansouri', 'C. Petit', 'B. Ouattara', 'D. Leroy', 'E. Cissé', 'G. Roux']
const SILKS: [string, string][] = [
  ['#00008b', '#2e8b3b'], ['#c0161d', '#ffffff'], ['#f2c200', '#1a1a1a'], ['#ffffff', '#1d3f9c'],
  ['#1a1a1a', '#e8731a'], ['#2e8b3b', '#f2c200'], ['#6a2a8a', '#ffffff'], ['#0e7c86', '#ffd1d1'],
  ['#e8731a', '#00008b'], ['#ffffff', '#c0161d'], ['#00008b', '#f2c200'], ['#8b1a4a', '#f2f2f2'],
]

function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeRunners(seed: number, count: number, nonRunners: number[] = []): Runner[] {
  const r = rng(seed)
  const names = [...HORSES].sort(() => r() - 0.5)
  return Array.from({ length: count }, (_, i) => {
    const runs = 6 + Math.floor(r() * 30)
    return {
      n: i + 1,
      name: names[i],
      jockey: JOCKEYS[Math.floor(r() * JOCKEYS.length)],
      trainer: TRAINERS[Math.floor(r() * TRAINERS.length)],
      form: Array.from({ length: 5 }, () => `${Math.floor(r() * 8) + 1}${'ap'[Math.floor(r() * 2)]}`).join(''),
      age: 3 + Math.floor(r() * 7),
      weight: 52 + Math.floor(r() * 10),
      wins: Math.floor(r() * (runs / 3)),
      runs,
      silk: SILKS[(i + seed) % SILKS.length],
      silkUrl: `https://assets.racingdata.pmu.fr/silks/20261213/ARG/${(seed % 5) + 1}/20261213-ARG-${(seed % 5) + 1}-${i + 1}.png`,
      nonRunner: nonRunners.includes(i + 1),
      sex: (['male', 'female', 'gelding'] as const)[Math.floor(r() * 3)],
      odds: Math.round((2 + rng(seed * 31 + i)() * 38) * 10) / 10,
    }
  })
}

function pick(seed: number, runners: Runner[], count: number) {
  const r = rng(seed)
  const pool = runners.filter((x) => !x.nonRunner).map((x) => x.n)
  const out: number[] = []
  while (out.length < count) {
    const i = Math.floor(r() * pool.length)
    out.push(pool.splice(i, 1)[0])
  }
  return out
}

const NOTES: Record<'low' | 'medium' | 'high', string> = {
  high: 'Strong recent form and a favourable draw. The pace should suit the base selections.',
  medium: 'An open race. Two or three runners stand out, but the going could change the order.',
  low: 'Hard to separate. A wide field with several unexposed runners, so cover your selections.',
}

const RATING_NOTES = [
  'Won its last two starts and is drawn well. The clear pick on form.',
  'Consistent placer, has run well at this distance.',
  'Needs a fast pace to come into it, but is dangerous on the day.',
]
const ANALYSIS =
  'Led from the start and kept a steady tempo, which discouraged challengers. The favourite was caught wide on the final bend and could not make up the ground. The going suited front-runners.'

interface RaceSeed {
  num: number
  name: string
  time: string
  inMin: number
  discipline: Discipline
  distance: number
  prize: number
  status: RaceStatus
  count: number
  nonRunners?: number[]
  games: GameId[]
  deadHeat?: boolean
  pending?: boolean
}

const ALL: GameId[] = ['simple_gagnant', 'simple_place', 'couple_gagnant', 'couple_place', 'couple_ordre', 'tierce']
const WITH_QUARTE: GameId[] = [...ALL, 'quarte']
const WITH_QUINTE: GameId[] = [...WITH_QUARTE, 'quinte']

function mockResult(seed: number, discipline: Discipline, distance: number) {
  const r = rng(seed + 7)
  let time = distance / (discipline === 'trot' ? 13.4 : 16.4)
  return Array.from({ length: 5 }, (_, i) => {
    const gap = i === 0 ? 0 : [0.1, 0.25, 0.5, 1, 1.5, 2][Math.floor(r() * 6)]
    time += gap * 0.2
    return { time: Math.round(time * 100) / 100, gap }
  })
}

function build(meetingId: string, seeds: RaceSeed[]): Race[] {
  return seeds.map((s, idx) => {
    const seed = meetingId.charCodeAt(1) * 100 + s.num * 7 + idx
    const runners = makeRunners(seed, s.count, s.nonRunners)
    if (s.discipline === 'flat') runners.forEach((ru, i) => (ru.draw = ((i + seed) % s.count) + 1))
    const conf = (['low', 'medium', 'high'] as const)[(seed + s.num) % 3]
    const finished = s.status === 'finished' && !s.pending
    const r = rng(seed + 99)
    const mult = (lo: number, hi: number) => Math.round((lo + r() * (hi - lo)) * 10) / 10
    return {
      id: `${meetingId}C${s.num}`,
      meetingId,
      num: s.num,
      name: s.name,
      time: s.time,
      inMin: s.inMin,
      discipline: s.discipline,
      distance: s.distance,
      prize: s.prize,
      status: s.status,
      runners,
      games: s.games,
      arrival: finished ? pick(seed + 5, runners, 5) : undefined,
      arrivalRanks: finished && s.deadHeat ? [1, 2, 2, 4, 5] : undefined,
      resultPending: s.pending || undefined,
      result: finished ? mockResult(seed, s.discipline, s.distance) : undefined,
      rapports: finished
        ? {
            simple_gagnant: [mult(2, 12)],
            simple_place: [mult(1.2, 3), mult(1.4, 4), mult(1.5, 5)],
            couple_gagnant: [mult(8, 60)],
            couple_place: [mult(3, 12), mult(4, 20), mult(5, 25)],
            couple_ordre: [mult(14, 120)],
            tierce: [mult(40, 400), mult(6, 40)],
            quarte: [mult(120, 1800), mult(12, 120)],
            quinte: [mult(500, 9000), mult(30, 600)],
          }
        : undefined,
      tip: {
        base: pick(seed + 1, runners, 2),
        outsiders: pick(seed + 2, runners, 2),
        confidence: conf,
        note: NOTES[conf],
        source: s.status === 'open' ? { kind: 'operator', name: 'Équipe pronostics', updatedAt: s.time.replace(/^(\d+)/, (h) => String(Math.max(0, +h - 2)).padStart(2, '0')) } : undefined,
        others:
          s.status === 'open' && s.num % 2 === 1
            ? [{ kind: 'partner' as const, name: 'Partenaire pronostics', base: pick(seed + 11, runners, 2), outsiders: pick(seed + 12, runners, 2), note: NOTES.medium, updatedAt: s.time.replace(/^(\d+)/, (h) => String(Math.max(0, +h - 3)).padStart(2, '0')) }]
            : undefined,
        updatedAt: s.status === 'open' && s.num % 2 === 1 ? s.time.replace(/^(\d+)/, (h) => String(Math.max(0, +h - 2)).padStart(2, '0')) : undefined,
        ratings:
          s.status === 'open' && s.num % 2 === 1
            ? pick(seed + 3, runners, 3).map((n, k) => ({ n, hearts: 5 - k, note: RATING_NOTES[k] }))
            : undefined,
      },
      analysis: finished && s.num % 2 === 1 ? { text: ANALYSIS, updatedAt: s.time.replace(/^(\d+):(\d+)/, (_, h, m) => `${h}:${String(Math.min(59, +m + 12)).padStart(2, '0')}`) } : undefined,
      disqualified: finished && s.num === 1 && meetingId === 'R1' ? [pick(seed + 5, runners, 5)[1]] : undefined,
      rapportsAt: finished ? s.time.replace(/^(\d+):(\d+)/, (_, h, m) => `${h}:${String(Math.min(59, +m + 20)).padStart(2, '0')}`) : undefined,
    }
  })
}

const R1 = build('R1', [
  { num: 1, name: 'Prix de la Gare', time: '13:50', inMin: -95, discipline: 'trot', distance: 2100, prize: 18000, status: 'finished', count: 10, games: ALL },
  { num: 2, name: 'Prix des Acacias', time: '14:25', inMin: -50, discipline: 'trot', distance: 2700, prize: 22000, status: 'finished', count: 12, games: ALL, deadHeat: true },
  { num: 3, name: 'Prix du Grand Baobab', time: '15:00', inMin: 14, discipline: 'trot', distance: 2850, prize: 45000, status: 'open', count: 14, nonRunners: [6], games: WITH_QUINTE },
  { num: 4, name: 'Prix de la Savane', time: '15:35', inMin: 49, discipline: 'trot', distance: 2100, prize: 20000, status: 'open', count: 9, games: ALL },
])

const R2 = build('R2', [
  { num: 1, name: 'Prix Harmattan', time: '14:10', inMin: -72, discipline: 'flat', distance: 1600, prize: 15000, status: 'finished', count: 8, games: ALL, pending: true },
  { num: 2, name: 'Prix du Désert', time: '14:45', inMin: 8, discipline: 'flat', distance: 1900, prize: 24000, status: 'suspended', count: 11, games: WITH_QUARTE },
  { num: 3, name: 'Prix des Dunes', time: '15:20', inMin: 33, discipline: 'flat', distance: 2200, prize: 30000, status: 'open', count: 12, games: WITH_QUARTE },
  { num: 4, name: 'Prix du Soir', time: '16:00', inMin: 73, discipline: 'hurdles', distance: 3200, prize: 16000, status: 'cancelled', count: 8, games: ALL },
])

export const RACES: Race[] = [...R1, ...R2]

export const MEETINGS: Meeting[] = [
  { id: 'R1', venue: 'Vincennes', country: 'FR', going: 'Good', weather: { kind: 'partly', temp: 11 }, raceIds: R1.map((r) => r.id) },
  { id: 'R2', venue: 'Cagnes-sur-Mer', country: 'FR', going: 'Soft', weather: { kind: 'rain', temp: 14, rain: 60 }, raceIds: R2.map((r) => r.id) },
]

export const getRace = (id: string) => RACES.find((r) => r.id === id)
export const getMeeting = (id: string) => MEETINGS.find((m) => m.id === id)

export interface Promo {
  id: string
  title: Record<'en' | 'fr' | 'ar', string>
  text: Record<'en' | 'fr' | 'ar', string>
  until: string
}

export const PROMOS: Promo[] = [
  {
    id: 'p1',
    title: { en: 'Welcome back weekend', fr: 'Week-end de retour', ar: 'عطلة نهاية الأسبوع للعائدين' },
    text: {
      en: 'Returning players get a free replay of one lost Simple Win ticket up to the stake limit shown in the terms.',
      fr: "Les joueurs de retour bénéficient d'un rejeu gratuit d'un ticket Simple Gagnant perdu, dans la limite indiquée dans les conditions.",
      ar: 'يحصل اللاعبون العائدون على إعادة مجانية لتذكرة فائز بسيط خاسرة ضمن الحد المبيّن في الشروط.',
    },
    until: '2026-12-20',
  },
  {
    id: 'p2',
    title: { en: 'Mobile money deposit bonus', fr: 'Bonus de dépôt mobile money', ar: 'مكافأة الإيداع عبر المحفظة المحمولة' },
    text: {
      en: 'A 10% bonus on your first mobile money deposit. Bonus funds are shown separately and wagering rules are listed in full.',
      fr: 'Un bonus de 10 % sur votre premier dépôt mobile money. Le bonus est affiché séparément et les conditions de mise sont détaillées.',
      ar: 'مكافأة 10% على أول إيداع عبر المحفظة المحمولة. تظهر المكافأة منفصلة وشروط اللعب مفصلة بالكامل.',
    },
    until: '2026-12-31',
  },
]

export interface Pool {
  id: string
  name: Record<'en' | 'fr' | 'ar', string>
  amount: number
  carried: number
  next: string
}

export const POOLS: Pool[] = [
  { id: 'c1', name: { en: 'Quinte+ jackpot', fr: 'Cagnotte Quinté+', ar: 'جائزة خماسي+' }, amount: 18500000, carried: 3, next: '2026-12-13' },
  { id: 'c2', name: { en: 'Weekend Tierce pool', fr: 'Cagnotte Tiercé du week-end', ar: 'جائزة الثلاثي لنهاية الأسبوع' }, amount: 4200000, carried: 1, next: '2026-12-14' },
]

/** Pool and prize values are defined in XOF and scaled to the tenant for display. */
export const CURRENCY_SCALE: Record<string, number> = { XOF: 1, MAD: 0.016, GHS: 0.02 }
