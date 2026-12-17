'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUp, BookOpen, CalendarDays, Gift, Menu, Moon, ReceiptText, SlidersHorizontal, Sparkles, Sun, Trophy, User, WifiOff, X, Ellipsis, ShieldCheck, ScanLine, Wallet } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { TENANTS, type Locale, type TenantId } from '@/lib/tenants'
import { useHref, useStore } from './store'
import { SlipPanel } from './slip'
import { StateBlock } from './ui'

function useNav() {
  const { t, tenant } = useStore()
  const items = [
    { href: '/', label: t('nav.programme'), Icon: CalendarDays, show: true },
    { href: '/resultats', label: t('nav.results'), Icon: Trophy, show: true },
    { href: '/pronostics', label: t('nav.predictions'), Icon: Sparkles, show: tenant.features.predictions },
    { href: '/guide', label: t('nav.guides'), Icon: BookOpen, show: true, secondary: true },
    { href: '/offres', label: t('nav.promos'), Icon: Gift, show: tenant.features.promos || tenant.features.pools, secondary: true },
    ...(tenant.extraNav ?? []).map((e) => ({ ...e, Icon: Menu, show: true, secondary: true })),
  ]
  return items.filter((i) => i.show) as { href: string; label: string; Icon: typeof Gift; show: boolean; secondary?: boolean }[]
}

/** Inline header items before the rest collapse into the More menu. */
const MAX_INLINE = 5

function isActive(pathname: string, base: string, href: string) {
  const p = base ? pathname.replace(/^\/embed/, '') || '/' : pathname
  return href === '/' ? p === '/' || p.startsWith('/course') : p.startsWith(href)
}

export function Brand() {
  const { tenant } = useStore()
  if (tenant.logo)
    return (
      <Image
        src={tenant.logo.src}
        width={tenant.logo.w}
        height={tenant.logo.h}
        alt={tenant.name}
        priority
        className={cn('h-11 w-auto max-w-40 object-contain', (tenant.logo.onDark || tenant.logo.lightChip) && 'rounded-md', tenant.logo.lightChip && 'dark:bg-white dark:p-1')}
      />
    )
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="flex size-9 items-center justify-center rounded-lg bg-primary-foreground text-sm font-extrabold text-primary">
        {tenant.name.slice(0, 1)}
      </span>
      <span className="text-lg font-extrabold tracking-tight">{tenant.name}</span>
    </span>
  )
}

function ThemeToggle() {
  const { theme, setTheme, t } = useStore()
  return (
    <button
      type="button"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="flex size-11 items-center justify-center rounded-lg text-primary-foreground hover:bg-primary-foreground/10"
      aria-label={`${t('c.theme')}: ${theme === 'dark' ? t('theme.light') : t('theme.dark')}`}
    >
      {theme === 'dark' ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
    </button>
  )
}

function DrawerTheme() {
  const { theme, setTheme, t } = useStore()
  const dark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted"
    >
      <span>{t('c.theme')}</span>
      <span className="flex items-center gap-2 text-muted-foreground">
        {dark ? <Moon className="size-5" aria-hidden /> : <Sun className="size-5" aria-hidden />}
        {dark ? t('theme.dark') : t('theme.light')}
      </span>
    </button>
  )
}

function LangSwitch({ compact }: { compact?: boolean }) {
  const { locale, setLocale, t } = useStore()
  const langs: { id: Locale; label: string; name: string }[] = [
    { id: 'fr', label: 'FR', name: 'Français' },
    { id: 'en', label: 'EN', name: 'English' },
    { id: 'ar', label: 'ع', name: 'العربية' },
  ]
  return (
    <div role="group" aria-label={t('c.language')} className={cn('inline-flex rounded-lg border border-border p-0.5', compact && 'border-primary-foreground/30 text-sm')}>
      {langs.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          aria-pressed={locale === l.id}
          aria-label={l.name}
          onClick={() => setLocale(l.id)}
          className={cn('min-h-10 min-w-10 rounded-md px-2 text-sm font-semibold', locale === l.id ? compact ? 'bg-primary-foreground/15 text-primary-foreground' : 'bg-primary text-primary-foreground' : compact ? 'hover:bg-primary-foreground/10' : 'hover:bg-muted')}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}

function SlipButton() {
  const { slip, slipOpen, setSlipOpen, t, fmt } = useStore()
  if (slip.length === 0 || slipOpen) return null
  const total = slip.reduce((a, b) => a + b.cost, 0)
  return (
    <button
      id="slip-toggle"
      type="button"
      aria-expanded={false}
      onClick={() => setSlipOpen(true)}
      className="fixed end-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 inline-flex min-h-12 items-center gap-2 rounded-lg bg-gold px-4 text-sm font-bold text-background shadow-lg md:bottom-4 xl:hidden"
    >
      <ReceiptText className="size-5" aria-hidden />
      {t('slip.view')}
      <span className="rounded-full bg-background/90 px-2 text-foreground">{slip.length}</span>
      <span className="tabular-nums">{fmt(total)}</span>
    </button>
  )
}

function AccountChip() {
  const { user, mode, balance, fmt, t } = useStore()
  const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold whitespace-nowrap sm:px-4'
  if (!user && mode === 'B')
    return (
      <Link href="/compte" className={cn(btn, 'bg-primary-foreground text-primary')}>
        {t('nav.account')}
      </Link>
    )
  if (!user)
    return (
      <div className="flex items-center gap-1.5">
        <Link href="/compte" className={cn(btn, 'border border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10')}>
          {t('c.login')}
        </Link>
        <Link href="/compte?view=register" className={cn(btn, 'bg-primary-foreground text-primary hover:opacity-90')}>
          {t('c.register')}
        </Link>
      </div>
    )
  return (
    <Link href="/compte" className={cn(btn, 'border border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10')}>
      {mode === 'B' ? (
        <>
          <User className="size-4" aria-hidden />
          {t('nav.account')}
        </>
      ) : (
        <>
          <Wallet className="size-4" aria-hidden />
          <span className="sr-only">{t('c.balance')}</span>
          <span className="tabular-nums">{fmt(balance)}</span>
        </>
      )}
    </Link>
  )
}

function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const nav = useNav()
  const pathname = usePathname()
  const { t, tx, tenant } = useStore()
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  useEffect(onClose, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  const link = 'flex min-h-12 items-center gap-3 rounded-lg px-3 text-base font-semibold hover:bg-muted'
  return (
    <dialog
      ref={ref}
      aria-label={tx('nav.menu')}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="drawer fixed inset-y-0 start-0 m-0 h-dvh max-h-dvh w-[min(88vw,22rem)] overflow-y-auto border-e border-border bg-card p-0 text-card-foreground"
    >
      <div className="flex items-center justify-between border-b border-border p-3">
        <Brand />
        <button type="button" onClick={onClose} aria-label={t('c.close')} className="flex size-11 items-center justify-center rounded-lg hover:bg-muted">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <nav aria-label={tx('nav.menu')} className="flex flex-col gap-1 p-3">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={isActive(pathname, '', n.href) ? 'page' : undefined} className={cn(link, isActive(pathname, '', n.href) && 'bg-accent text-accent-foreground')}>
            <n.Icon className="size-5" aria-hidden />
            {n.label}
          </Link>
        ))}
        <Link href="/ticket" aria-current={pathname.startsWith('/ticket') ? 'page' : undefined} className={cn(link, pathname.startsWith('/ticket') && 'bg-accent text-accent-foreground')}>
          <ScanLine className="size-5" aria-hidden />
          {tx('nav.verify')}
        </Link>
      </nav>
      <nav aria-label={tx('nav.secondary')} className="border-t border-border p-3">
        <h2 className="px-3 pb-1 text-sm font-bold text-muted-foreground">{tx('nav.secondary')}</h2>
        {[
          ['/legal/faq', tx('ft.faq')],
          ['/legal/contact', tx('ft.contact')],
          ['/legal/responsible', tx('ft.rg')],
          ['/legal/terms', tx('ft.terms')],
          ['/legal/privacy', tx('ft.privacy')],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="flex min-h-11 items-center px-3 text-sm hover:underline">
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex flex-col gap-3 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <h2 className="px-1 text-sm font-bold text-muted-foreground">{tx('nav.preferences')}</h2>
        <LangSwitch />
        <DrawerTheme />
        <p className="flex items-center gap-2 px-1 text-sm text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0" aria-hidden />
          {tenant.minAge}+ · {t('rg.help')}: <span dir="ltr">{tenant.helpline}</span>
        </p>
      </div>
    </dialog>
  )
}

function Header({ onMenu }: { onMenu: () => void }) {
  const { tenant, tx } = useStore()
  const nav = useNav()
  const pathname = usePathname()
  return (
    <header className="[--primary:var(--chrome)] [--primary-foreground:var(--chrome-foreground)] sticky top-0 z-40 border-b border-primary-foreground/15 bg-primary text-primary-foreground">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-1">
          <button type="button" onClick={onMenu} aria-label={tx('nav.menu')} className="-ms-2 hidden size-11 items-center justify-center rounded-lg text-primary-foreground hover:bg-primary-foreground/10 md:flex lg:hidden">
            <Menu className="size-5" aria-hidden />
          </button>
          <Link href="/" aria-label={tenant.name}>
            <Brand />
          </Link>
        </div>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.slice(0, MAX_INLINE).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(pathname, '', n.href) ? 'page' : undefined}
              className={cn('flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold', isActive(pathname, '', n.href) ? 'bg-primary-foreground/15 text-primary-foreground' : 'hover:bg-primary-foreground/10')}
            >
              {n.label}
            </Link>
          ))}
          {nav.length > MAX_INLINE && (
            <button type="button" onClick={onMenu} className="flex min-h-11 items-center gap-1 rounded-lg px-3 text-sm font-semibold hover:bg-muted">
              <Ellipsis className="size-4" aria-hidden />
              {tx('nav.more')}
            </button>
          )}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <div className="hidden lg:block">
            <LangSwitch compact />
          </div>
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <AccountChip />
        </div>
      </div>
    </header>
  )
}

function BottomNav({ onMenu }: { onMenu: () => void }) {
  const nav = useNav().filter((n) => !n.secondary)
  const pathname = usePathname()
  const { t, tx } = useStore()
  const cell = (active: boolean) => cn('flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0 text-xs font-semibold leading-tight', active ? 'text-primary' : 'text-muted-foreground')
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto flex max-w-lg">
        {nav.map((n) => {
          const active = isActive(pathname, '', n.href)
          return (
            <li key={n.href} className="min-w-0 flex-1">
              <Link href={n.href} aria-current={active ? 'page' : undefined} className={cell(active)}>
                <n.Icon className="size-5" aria-hidden />
                <span className="max-w-full">{n.label}</span>
              </Link>
            </li>
          )
        })}
        <li className="min-w-0 flex-1">
          <Link href="/compte" aria-current={pathname.startsWith('/compte') ? 'page' : undefined} className={cell(pathname.startsWith('/compte'))}>
            <User className="size-5" aria-hidden />
            <span className="max-w-full">{t('nav.account')}</span>
          </Link>
        </li>
        <li className="min-w-0 flex-1">
          <button type="button" onClick={onMenu} className={cell(false)}>
            <Ellipsis className="size-5" aria-hidden />
            <span className="max-w-full">{tx('nav.more')}</span>
          </button>
        </li>
      </ul>
    </nav>
  )
}

export function ResponsibleStrip() {
  const { t, tenant } = useStore()
  return (
    <section aria-labelledby="rg-title" className="rounded-xl border border-primary-foreground/30 bg-primary-foreground/10 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-foreground text-xs font-extrabold text-primary">{tenant.minAge}+</span>
        <h2 id="rg-title" className="font-bold">
          {t('rg.title')}
        </h2>
        <p className="text-primary-foreground/80">{t('rg.text')}</p>
        <p className="font-semibold">
          {t('rg.help')}: <span dir="ltr">{tenant.helpline}</span>
        </p>
      </div>
    </section>
  )
}

function Footer() {
  const { t, tx, tenant } = useStore()
  const cols: { title: string; links: { href: string; label: string }[] }[] = [
    {
      title: tx('ft.discover'),
      links: [
        { href: '/', label: tx('ft.races') },
        { href: '/resultats', label: tx('ft.results') },
        ...(tenant.features.predictions ? [{ href: '/pronostics', label: tx('ft.predictions') }] : []),
        { href: '/ticket', label: tx('ft.verify') },
      ],
    },
    {
      title: tx('ft.help'),
      links: [
        { href: '/guide', label: tx('ft.howto') },
        { href: '/legal/contact', label: tx('ft.contact') },
        { href: '/legal/faq', label: tx('ft.faq') },
      ],
    },
    {
      title: tx('ft.info'),
      links: [
        { href: '/legal/about', label: tx('ft.about') },
        { href: '/legal/limits', label: tx('ft.limits') },
        { href: '/legal/terms', label: tx('ft.terms') },
        { href: '/legal/privacy', label: tx('ft.privacy') },
        { href: '/legal/responsible', label: tx('ft.rg') },
      ],
    },
  ]
  return (
    <footer className="[--primary:var(--chrome)] [--primary-foreground:var(--chrome-foreground)] mt-12 border-t border-primary-foreground/15 bg-primary pb-24 text-primary-foreground md:pb-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:gap-8 md:py-8">
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-[1.2fr_repeat(3,1fr)] md:gap-8">
          <div className="col-span-2 flex flex-col items-start gap-1 md:col-span-1 md:gap-3">
            <Brand />
            <p className="flex items-center gap-2 text-xs text-primary-foreground/80">
              {tx('ft.powered')}
              <a
                href="https://flexbet-software.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FLEXBET (opens in a new tab)"
                className="inline-flex min-h-11 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Image src="/logos/flexbet.png" width={80} height={20} alt="FLEXBET" className="h-5 w-auto dark:rounded dark:bg-white dark:px-1" />
              </a>
            </p>
          </div>
          {cols.map((c) => (
            <nav key={c.title} aria-label={c.title} className="min-w-0 last:col-span-2 md:last:col-span-1 max-md:last:[&_ul]:grid max-md:last:[&_ul]:grid-cols-2 max-md:last:[&_ul]:gap-x-4">
              <h2 className="mb-0.5 text-sm font-bold">{c.title}</h2>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="inline-flex min-h-10 items-center text-sm text-primary-foreground/80 underline-offset-4 hover:text-primary-foreground hover:underline md:min-h-11">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <ResponsibleStrip />
        <div className="w-fit max-w-full text-xs text-primary-foreground/80">
          <div className="flex flex-col gap-1">
            <p>{tx('ft.operator', { name: tenant.name, j: tenant.jurisdiction })}</p>
            <p>{tx('ft.copy', { name: tenant.name, age: tenant.minAge })}</p>
          </div>
        </div>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={tx('race.top')} title={tx('race.top')} className="fixed bottom-20 right-4 z-50 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:bottom-6 md:right-6">
          <ArrowUp className="size-5" aria-hidden />
        </button>
      </div>
    </footer>
  )
}

function OfflineBanner() {
  const { offline, t } = useStore()
  if (!offline) return null
  return (
    <div role="status" className="flex items-center justify-center gap-2 bg-warning/15 px-4 py-2 text-sm font-semibold text-warning">
      <WifiOff className="size-4" aria-hidden />
      {t('state.offlineTitle')}. {t('state.offlineText')}
    </div>
  )
}

function ProtoPanel() {
  const ref = useRef<HTMLDialogElement>(null)
  const { t, tx, tenant, setTenantId, locale, setLocale, theme, setTheme, mode, setMode, offline, setOffline, forceError, setForceError, net, setNet } = useStore()
  const sel = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 text-sm'
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-label={t('proto.title')}
        className="fixed start-0 bottom-24 z-30 inline-flex size-11 items-center justify-center rounded-s-none rounded-e-full border border-s-0 border-border bg-card/90 shadow-md backdrop-blur md:bottom-6"
      >
        <SlidersHorizontal className="size-5" aria-hidden />
      </button>
      <dialog ref={ref} aria-labelledby="proto-title" className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-border bg-card p-0 text-card-foreground">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 id="proto-title" className="font-bold">
            {t('proto.title')}
          </h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label={t('c.close')} className="flex size-11 items-center justify-center rounded-lg hover:bg-muted">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="flex flex-col gap-4 p-4">
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {t('proto.tenant')}
            <select className={sel} value={tenant.id} onChange={(e) => setTenantId(e.target.value as TenantId)}>
              {Object.values(TENANTS).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">
            {t('proto.lang')}
            <select className={sel} value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="ar">العربية (RTL)</option>
            </select>
          </label>
          <fieldset className="flex flex-col gap-1.5 text-sm font-semibold">
            <legend className="mb-1.5">{t('proto.theme')}</legend>
            <div className="flex gap-2">
              {(['light', 'dark'] as const).map((th) => (
                <button key={th} type="button" aria-pressed={theme === th} onClick={() => setTheme(th)} className={cn('min-h-11 flex-1 rounded-lg border border-border', theme === th && 'bg-primary text-primary-foreground')}>
                  {t(`theme.${th}`)}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="flex flex-col gap-1.5 text-sm font-semibold">
            <legend className="mb-1.5">{t('proto.mode')}</legend>
            <div className="flex gap-2">
              {(['A', 'B'] as const).map((m) => (
                <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={cn('min-h-11 flex-1 rounded-lg border border-border', mode === m && 'bg-primary text-primary-foreground')}>
                  {m === 'A' ? 'A: Standalone' : 'B: External account'}
                </button>
              ))}
              <Link href="/modes" className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-border hover:bg-muted">
                C: Headless
              </Link>
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={offline} onChange={(e) => setOffline(e.target.checked)} />
            {t('proto.offline')}
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={forceError} onChange={(e) => setForceError(e.target.checked)} />
            {t('proto.error')}
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={net === 'slow'} onChange={(e) => setNet(e.target.checked ? 'slow' : 'normal')} />
            {tx('proto.slow')}
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
            <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={net === 'timeout'} onChange={(e) => setNet(e.target.checked ? 'timeout' : 'normal')} />
            {tx('proto.timeout')}
          </label>
          <section aria-labelledby="proto-notes" className="flex flex-col gap-2 rounded-lg border border-border bg-muted p-3 text-sm">
            <h3 id="proto-notes" className="font-semibold">Testing notes</h3>
            <ul className="flex list-disc flex-col gap-1.5 ps-5 text-muted-foreground">
              <li>{t('c.simulated')}.</li>
              <li>Sign-up verification code: 123456.</li>
              <li>Ticket check references: HV4-0001-WIN (winning), HV4-0002-LOS (not winning), HV4-0003-PND (pending). Tickets placed here are also recognised.</li>
              <li>Fields shown as &quot;Not provided&quot; are not part of the sample data and are never estimated.</li>
              <li>Past programmes are not archived; use Results for settled races. Form and results are fictional.</li>
              <li>Licence details and jurisdiction are demo values to confirm with each operator.</li>
            </ul>
          </section>
        </div>
      </dialog>
    </>
  )
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { t } = useStore()
  const [menu, setMenu] = useState(false)
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
        {t('skip')}
      </a>
      <OfflineBanner />
      <Header onMenu={() => setMenu(true)} />
      <div className="mx-auto flex w-full max-w-6xl flex-1 items-start gap-6 px-4 xl:has-[aside[data-slip]]:max-w-[93rem]">
        <main id="main" className="min-w-0 flex-1 py-6 md:py-8">
          {children}
        </main>
        <SlipPanel />
      </div>
      <Footer />
      <BottomNav onMenu={() => setMenu(true)} />
      <MenuDrawer open={menu} onClose={() => setMenu(false)} />
      <SlipButton />
      <ProtoPanel />
    </div>
  )
}

export function EmbedShell({ children }: { children: React.ReactNode }) {
  const { offline, slip, slipOpen, setSlipOpen, t, fmt } = useStore()
  const href = useHref()
  const total = slip.reduce((a, b) => a + b.cost, 0)
  return (
    <div className="flex min-h-dvh flex-col">
      {offline && (
        <div className="p-3">
          <StateBlock kind="offline" title={t('state.offlineTitle')} text={t('state.offlineText')} />
        </div>
      )}
      <main id="main" className="w-full flex-1 px-3 py-4">
        {children}
      </main>
      <div className="px-3 pb-3">
        <SlipPanel inline />
      </div>
      {slip.length > 0 && (
        <button type="button" aria-expanded={slipOpen} id="slip-toggle" onClick={() => setSlipOpen(!slipOpen)} className="sticky bottom-0 flex min-h-14 w-full items-center justify-between bg-gold px-4 font-bold text-background">
          <span className="inline-flex items-center gap-2">
            <ReceiptText className="size-5" aria-hidden />
            {t('slip.view')} ({slip.length})
          </span>
          <span className="tabular-nums">{fmt(total)}</span>
        </button>
      )}
      <span hidden>{href('/')}</span>
    </div>
  )
}
