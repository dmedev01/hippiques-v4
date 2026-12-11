'use client'

import { CheckCircle2, Clock, SearchX, Ticket, Trophy, XCircle } from 'lucide-react'
import { useState } from 'react'
import { getRace } from '@/lib/mock'
import { cn } from '@/lib/utils'
import { useStore } from './store'

type Result = { kind: 'valid'; race: string } | { kind: 'won' } | { kind: 'lost' } | { kind: 'invalid' } | { kind: 'pending' }

const DEMO = { won: 'HV4-0001-WIN', lost: 'HV4-0002-LOS', pending: 'HV4-0003-PND' }

export function TicketCheck({ id = 'tk' }: { id?: string }) {
  const { tx, placed } = useStore()
  const [ref, setRef] = useState('')
  const [res, setRes] = useState<Result | null>(null)

  function check(e: React.FormEvent) {
    e.preventDefault()
    const v = ref.trim().toUpperCase()
    const mine = placed.find((p) => p.ref === v)
    if (mine) {
      const r = getRace(mine.raceId)
      setRes(r?.status === 'finished' ? { kind: 'lost' } : { kind: 'valid', race: r ? `${r.meetingId}C${r.num}` : mine.raceId })
    } else if (v === DEMO.won) setRes({ kind: 'won' })
    else if (v === DEMO.lost) setRes({ kind: 'lost' })
    else if (v === DEMO.pending) setRes({ kind: 'pending' })
    else setRes({ kind: 'invalid' })
  }

  const view = res && {
    valid: { Icon: CheckCircle2, cls: 'bg-accent text-accent-foreground', title: tx('tk.valid'), text: tx('tk.validText', { race: res.kind === 'valid' ? res.race : '' }) },
    won: { Icon: Trophy, cls: 'bg-accent text-accent-foreground', title: tx('tk.won'), text: tx('tk.wonText') },
    lost: { Icon: XCircle, cls: 'bg-muted text-foreground', title: tx('tk.lost'), text: tx('tk.lostText') },
    invalid: { Icon: SearchX, cls: 'bg-destructive/10 text-destructive', title: tx('tk.invalid'), text: tx('tk.invalidText') },
    pending: { Icon: Clock, cls: 'bg-warning/15 text-warning', title: tx('tk.pending'), text: tx('tk.pendingText') },
  }[res.kind]

  return (
    <section aria-labelledby={`${id}-t`} className="rounded-2xl border border-border bg-card p-4">
      <h2 id={`${id}-t`} className="flex items-center gap-2 text-lg font-bold">
        <Ticket className="size-5 text-primary" aria-hidden />
        {tx('tk.title')}
      </h2>
      <form onSubmit={check} className="mt-3 flex flex-col gap-2">
        <label htmlFor={`${id}-ref`} className="text-sm font-semibold">
          {tx('tk.ref')}
        </label>
        <input
          id={`${id}-ref`}
          value={ref}
          onChange={(e) => {
            setRef(e.target.value)
            setRes(null)
          }}
          dir="ltr"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={tx('tk.placeholder')}
          className="min-h-11 rounded-lg border border-input bg-background px-3 font-mono"
        />
        <button type="submit" disabled={!ref.trim()} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {tx('tk.validate')}
        </button>
      </form>
      <div aria-live="polite" className="mt-3">
        {view && (
          <div className={cn('flex gap-3 rounded-xl p-3', view.cls)}>
            <view.Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <p className="font-bold">{view.title}</p>
              <p className="text-sm">{view.text}</p>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{tx('tk.demo', { a: DEMO.won, b: DEMO.lost, c: DEMO.pending })}</p>
    </section>
  )
}
