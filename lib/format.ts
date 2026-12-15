import type { Locale } from './tenants'

// Latin digits for Arabic: most African Arabic-speaking markets read prices in Western numerals.
const numLocale = (l: Locale) => (l === 'ar' ? 'ar-u-nu-latn' : l === 'fr' ? 'fr-FR' : 'en-GB')

export function money(amount: number, currency: string, l: Locale) {
  return new Intl.NumberFormat(numLocale(l), {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount)
}

export function longDate(d: Date, l: Locale) {
  return new Intl.DateTimeFormat(numLocale(l), { weekday: 'long', day: 'numeric', month: 'long' }).format(d)
}

export function shortDateTime(iso: string, l: Locale) {
  return new Intl.DateTimeFormat(numLocale(l), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  )
}

export function formatCountdown(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

/** Official race time, e.g. 1'38"40. */
export function formatRaceTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const rest = seconds - m * 60
  const s = Math.floor(rest)
  const cc = Math.round((rest - s) * 100) % 100
  return `${m}'${String(s).padStart(2, '0')}"${String(cc).padStart(2, '0')}`
}
