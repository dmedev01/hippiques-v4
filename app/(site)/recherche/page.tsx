import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Market research and product notes' }

const FINDINGS = [
  {
    site: 'pmu.fr',
    points: [
      'Regulatory approval numbers (hippique, sportif, poker) are shown prominently, so trust is established before any sign-up.',
      'Inactivity notice: the session is closed after 30 minutes and the player is told why. We keep the same idea for the wallet session.',
      'A phone support number is visible at all times. Human support is part of the offer, not hidden in a help centre.',
    ],
  },
  {
    site: 'equidia.fr',
    points: [
      'Race cards carry the full identity on one line: R4C2, venue, runners, discipline, class, distance, rail, prize. Our race rows reuse this order.',
      'A four-state legend (finished, running, upcoming, cancelled) is always visible. We extend it with suspended and closed because bets depend on it.',
      'A rail of "next races" sits above the full programme, which is the main shortcut for returning players. Our hero card does the same.',
    ],
  },
  {
    site: 'paris-turf.com',
    points: [
      'Race codes (R1C8) are the common language of the sport, so every race shows its code.',
      'Programme is grouped by meeting, and each race shows runners and start time. Finished races switch to the arrival (for example 1-2-3-7-4).',
      'Predictions are a synthesis by several experts, with a clear "imminent" label for races about to start.',
    ],
  },
]

const TENANTS = [
  ['PMUC', 'pmuc.cm, betsporter.cm', 'Live'],
  ['LONACI', 'pmu.lonacionline.net', 'Live'],
  ['LONANI', 'To be confirmed', 'Live'],
  ['Sonal', 'test.sonal.flexbet-software.com', 'Staging'],
]

const OPEN = [
  'Brand colours for every operator are placeholders (one hue each) until logos are supplied.',
  'Currency, minimum age, stake limits and the list of bet types per operator are assumptions and must be confirmed.',
  'Race data, rapports and predictions are sample data. Nothing here is connected to a real feed.',
  'Two public pages were still loading or empty when we checked (the PMUC embed and the LONACI page), and Sonal staging showed no meetings. They could not be used as references.',
]

export default function ResearchPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <header>
        <h1 className="text-2xl font-bold md:text-3xl">Market research and product notes</h1>
        <p className="mt-1 text-muted-foreground">What we observed on the three reference sites, and what we kept. This page is for the team, not for players.</p>
      </header>
      {FINDINGS.map((f) => (
        <section key={f.site} aria-labelledby={f.site}>
          <h2 id={f.site} className="mb-2 text-xl font-bold">
            {f.site}
          </h2>
          <ul className="flex list-disc flex-col gap-2 ps-5">
            {f.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </section>
      ))}
      <section aria-labelledby="tenants">
        <h2 id="tenants" className="mb-2 text-xl font-bold">
          Operators (tenants)
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-start text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3 text-start">Operator</th>
                <th className="p-3 text-start">Domain</th>
                <th className="p-3 text-start">Status</th>
              </tr>
            </thead>
            <tbody>
              {TENANTS.map((r) => (
                <tr key={r[0]} className="border-t border-border">
                  {r.map((c) => (
                    <td key={c} className="p-3">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section aria-labelledby="open">
        <h2 id="open" className="mb-2 text-xl font-bold">
          Still to confirm
        </h2>
        <ul className="flex list-disc flex-col gap-2 ps-5">
          {OPEN.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>
    </div>
  )
}
