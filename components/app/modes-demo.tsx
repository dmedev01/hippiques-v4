'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type HostEvent = { type: string; payload: string }

const WIDTHS = [
  { id: 'phone', label: 'Phone (390)', w: 390 },
  { id: 'tablet', label: 'Tablet (768)', w: 768 },
  { id: 'full', label: 'Full width', w: 0 },
]

export function ModesDemo() {
  const frame = useRef<HTMLIFrameElement>(null)
  const [width, setWidth] = useState(WIDTHS[0])
  const [log, setLog] = useState<HostEvent[]>([])

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const d = e.data as { source?: string; type?: string; payload?: string } | null
      if (d?.source !== 'hippique' || !d.type) return
      setLog((l) => [{ type: d.type!, payload: d.payload ?? '' }, ...l].slice(0, 10))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const send = (type: string, value: string) => frame.current?.contentWindow?.postMessage({ type, value }, '*')

  const btn = 'min-h-11 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-muted'

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold md:text-3xl">Integration modes</h1>
        <p className="mt-1 max-w-3xl text-muted-foreground">
          One racing product, three ways to deploy it. Mode A is this standalone site. Mode B is the same site where the operator owns sign-in and wallet (switch it in the Prototype panel). Mode C, below, is the racing module embedded in an operator page: the host owns the session, theme and language, and the module reports events back.
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Host page preview" className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {WIDTHS.map((w) => (
              <button key={w.id} type="button" aria-pressed={width.id === w.id} onClick={() => setWidth(w)} className={cn(btn, width.id === w.id && 'border-primary bg-primary text-primary-foreground hover:bg-primary')}>
                {w.label}
              </button>
            ))}
          </div>
          <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-3">
            <p className="mb-2 text-sm font-semibold text-muted-foreground">Operator page (host)</p>
            <div className="mx-auto overflow-hidden rounded-xl border border-border bg-background" style={{ width: width.w ? `min(100%, ${width.w}px)` : '100%' }}>
              <iframe ref={frame} src="/embed" title="Embedded racing module" className="block h-[40rem] w-full" />
            </div>
          </div>
        </section>
        <aside className="flex flex-col gap-4">
          <section className="rounded-2xl border border-border bg-card p-4">
            <h2 className="font-bold">Host to module</h2>
            <p className="mb-3 text-sm text-muted-foreground">Messages the host page sends.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={() => send('host.theme', 'light')}>
                Light
              </button>
              <button type="button" className={btn} onClick={() => send('host.theme', 'dark')}>
                Dark
              </button>
              {['fr', 'en', 'ar'].map((l) => (
                <button key={l} type="button" className={btn} onClick={() => send('host.locale', l)}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-border bg-card p-4" aria-live="polite">
            <h2 className="font-bold">Module to host</h2>
            <p className="mb-3 text-sm text-muted-foreground">Events received by the host page.</p>
            {log.length === 0 ? (
              <p className="text-sm text-muted-foreground">Add a bet and confirm it in the frame to see events here.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {log.map((l, i) => (
                  <li key={i} className="rounded-lg bg-muted p-2 text-sm">
                    <span className="font-mono font-semibold">{l.type}</span>
                    <span className="block text-muted-foreground">{l.payload}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
