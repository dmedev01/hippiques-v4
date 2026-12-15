'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { DICTS, type Key } from '@/lib/i18n'
import { XDICTS, type XKey } from '@/lib/i18n-extra'
import { TENANTS, type Locale, type Tenant, type TenantId } from '@/lib/tenants'
import type { GameId } from '@/lib/games'
import { money } from '@/lib/format'
import { getRace } from '@/lib/mock'

export type Mode = 'A' | 'B' | 'C'
export type Theme = 'light' | 'dark'
export type SelfExclusion = 'none' | 'h24' | 'd7' | 'd30' | 'perm'

export interface Ticket {
  id: string
  raceId: string
  game: GameId
  ordered: boolean
  picks: number[]
  formula?: 'standard' | 'champ'
  bases?: number[]
  associes?: number[]
  unit: number
  combos: number
  cost: number
}

export interface PlacedTicket extends Ticket {
  ref: string
  placedAt: string
}

export interface Tx {
  id: string
  label: string
  amount: number
  at: string
}

export interface HostEvent {
  type: string
  payload: string
  at: string
}

interface User {
  name: string
  host?: boolean
}

/* ---- shared 1s race clock (server snapshot = 0 so SSR and first paint match) ---- */
let seconds = 0
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()
function subscribe(cb: () => void) {
  listeners.add(cb)
  if (!timer)
    timer = setInterval(() => {
      seconds += 1
      listeners.forEach((l) => l())
    }, 1000)
  return () => {
    listeners.delete(cb)
    if (listeners.size === 0 && timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
}
export const useClock = () => useSyncExternalStore(subscribe, () => seconds, () => 0)

/* ---- store ---- */
interface Store {
  locale: Locale
  setLocale: (l: Locale) => void
  theme: Theme
  setTheme: (t: Theme) => void
  tenant: Tenant
  setTenantId: (id: TenantId) => void
  mode: Mode
  setMode: (m: Mode) => void
  frame: number
  setFrame: (w: number) => void
  offline: boolean
  setOffline: (v: boolean) => void
  forceError: boolean
  setForceError: (v: boolean) => void
  net: 'normal' | 'slow' | 'timeout'
  setNet: (v: 'normal' | 'slow' | 'timeout') => void
  tx: (key: XKey, vars?: Record<string, string | number>) => string
  t: (key: Key, vars?: Record<string, string | number>) => string
  fmt: (amount: number) => string
  user: User | null
  login: (name: string) => void
  logout: () => void
  balance: number
  deposit: (amount: number) => 'ok' | 'limit'
  withdraw: (amount: number) => 'ok' | 'insufficient'
  slip: Ticket[]
  addTicket: (t: Omit<Ticket, 'id'>) => void
  removeTicket: (id: string) => void
  clearSlip: () => void
  slipOpen: boolean
  setSlipOpen: (v: boolean) => void
  confirmSlip: () => Promise<{ ok: true; tickets: PlacedTicket[] } | { ok: false }>
  placed: PlacedTicket[]
  txs: Tx[]
  depositLimit: number | null
  setDepositLimit: (v: number | null) => void
  exclusion: SelfExclusion
  setExclusion: (v: SelfExclusion) => void
  events: HostEvent[]
}

const Ctx = createContext<Store | null>(null)

export function useStore() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useStore must be used within AppProvider')
  return c
}

let uid = 0
const nextId = (p: string) => `${p}${++uid}`

export function AppProvider({ children, initialMode = 'A' }: { children: React.ReactNode; initialMode?: Mode }) {
  const [locale, setLocale] = useState<Locale>('fr')
  const [theme, setTheme] = useState<Theme>('light')
  const [tenantId, setTenantIdState] = useState<TenantId>('neutral')
  const [mode, setMode] = useState<Mode>(initialMode)
  const [frame, setFrame] = useState(480)
  const [offline, setOffline] = useState(false)
  const [forceError, setForceError] = useState(false)
  const [net, setNet] = useState<'normal' | 'slow' | 'timeout'>('normal')
  const tenant = TENANTS[tenantId]

  const [localUser, setLocalUser] = useState<User | null>(null)
  const [balance, setBalance] = useState(tenant.startBalance)
  const [slip, setSlip] = useState<Ticket[]>([])
  const [slipOpen, setSlipOpen] = useState(false)
  const [placed, setPlaced] = useState<PlacedTicket[]>([])
  const [txs, setTxs] = useState<Tx[]>([])
  const [depositLimit, setDepositLimit] = useState<number | null>(null)
  const [exclusion, setExclusion] = useState<SelfExclusion>('none')
  const [events, setEvents] = useState<HostEvent[]>([])

  useEffect(() => {
    const el = document.documentElement
    el.lang = locale
    el.dir = locale === 'ar' ? 'rtl' : 'ltr'
    el.classList.toggle('dark', theme === 'dark')
    el.dataset.tenant = tenantId
    el.style.setProperty('--brand-h', String(TENANTS[tenantId].brandHue))
  }, [locale, theme, tenantId])

  /* Host page (mode C) can drive theme, language and operator through postMessage. */
  useEffect(() => {
    if (initialMode !== 'C') return
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { type?: string; value?: string } | null
      if (!d || typeof d.type !== 'string') return
      if (d.type === 'host.theme' && (d.value === 'light' || d.value === 'dark')) setTheme(d.value)
      if (d.type === 'host.locale' && (d.value === 'en' || d.value === 'fr' || d.value === 'ar')) setLocale(d.value)
      if (d.type === 'host.tenant' && d.value && d.value in TENANTS) setTenantId(d.value as TenantId)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMode])

  const setTenantId = useCallback((id: TenantId) => {
    const next = TENANTS[id]
    setTenantIdState(id)
    setLocale(next.defaultLocale)
    setBalance(next.startBalance)
    setSlip([])
    setPlaced([])
    setTxs([])
    setDepositLimit(null)
  }, [])

  const t = useCallback<Store['t']>(
    (key, vars) => {
      let s = DICTS[locale][key] ?? DICTS.en[key]
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    },
    [locale],
  )

  const tx = useCallback<Store['tx']>(
    (key, vars) => {
      let s = XDICTS[locale][key] ?? XDICTS.en[key]
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
      return s
    },
    [locale],
  )

  const fmt = useCallback((amount: number) => money(amount, tenant.currency, locale), [tenant.currency, locale])

  const emit = useCallback((type: string, payload: string) => {
    setEvents((e) => [{ type, payload, at: new Date().toISOString() }, ...e].slice(0, 8))
    if (typeof window !== 'undefined' && window.parent !== window) window.parent.postMessage({ source: 'hippique', type, payload }, '*')
  }, [])

  const user = mode === 'C' ? { name: 'host-user-4821', host: true } : localUser

  const pushTx = useCallback((label: string, amount: number) => {
    setTxs((x) => [{ id: nextId('tx'), label, amount, at: new Date().toISOString() }, ...x])
  }, [])

  const value = useMemo<Store>(
    () => ({
      locale,
      setLocale,
      theme,
      setTheme,
      tenant,
      setTenantId,
      mode,
      setMode,
      frame,
      setFrame,
      offline,
      setOffline,
      forceError,
      setForceError,
      net,
      setNet,
      tx,
      t,
      fmt,
      user,
      login: (name) => setLocalUser({ name }),
      logout: () => setLocalUser(null),
      balance,
      deposit: (amount) => {
        if (depositLimit !== null && amount > depositLimit) return 'limit'
        setBalance((b) => b + amount)
        pushTx('deposit', amount)
        return 'ok'
      },
      withdraw: (amount) => {
        if (amount > balance) return 'insufficient'
        setBalance((b) => b - amount)
        pushTx('withdraw', -amount)
        return 'ok'
      },
      slip,
      addTicket: (tk) => setSlip((s) => [...s, { ...tk, id: nextId('s') }]),
      removeTicket: (id) => setSlip((s) => s.filter((x) => x.id !== id)),
      clearSlip: () => setSlip([]),
      slipOpen,
      setSlipOpen,
      confirmSlip: async () => {
        await new Promise((r) => setTimeout(r, 900))
        if (forceError || offline) return { ok: false }
        const total = slip.reduce((a, b) => a + b.cost, 0)
        const now = new Date().toISOString()
        const tickets = slip.map<PlacedTicket>((s) => ({
          ...s,
          ref: `HV4-${String(1000 + Math.floor(Math.random() * 9000))}-${String(Math.floor(Math.random() * 900) + 100)}`,
          placedAt: now,
        }))
        setPlaced((p) => [...tickets, ...p])
        setBalance((b) => b - total)
        pushTx('bet', -total)
        setSlip([])
        if (mode === 'C') emit('ticket.confirmed', `${tickets.length} ticket(s), total ${money(total, tenant.currency, locale)}`)
        return { ok: true, tickets }
      },
      placed,
      txs,
      depositLimit,
      setDepositLimit,
      exclusion,
      setExclusion,
      events,
    }),
    [locale, theme, tenant, setTenantId, mode, frame, offline, forceError, net, tx, t, fmt, user, balance, slip, slipOpen, placed, txs, depositLimit, exclusion, events, pushTx, emit],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** Route prefix: the headless build lives under /embed. */
export function useHref() {
  const { mode } = useStore()
  return useCallback((path: string) => (mode === 'C' ? `/embed${path === '/' ? '' : path}` : path), [mode])
}

/** Effective state of a race after applying the shared clock. */
export function useRaceState(raceId: string) {
  const sec = useClock()
  const race = getRace(raceId)
  if (!race) return { status: 'cancelled' as const, remaining: 0 }
  const remaining = race.inMin * 60 - sec
  const status = race.status === 'open' && remaining <= 0 ? ('closed' as const) : race.status
  return { status, remaining }
}
