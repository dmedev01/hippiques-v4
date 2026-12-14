import codes from './meeting-codes.json'

const normalise = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[-\s]+/g, ' ')
    .trim()

const BY_NAME = new Map(codes.map((c) => [normalise(c.text), c.code]))

/** Operator shortcode for a meeting (e.g. VIN for Vincennes). Unknown venues fall back to their first three letters. */
export function meetingCode(venue: string) {
  const key = normalise(venue)
  return BY_NAME.get(key) ?? key.replace(/[^A-Z]/g, '').slice(0, 3)
}
