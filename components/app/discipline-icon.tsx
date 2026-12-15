'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { normalizeDiscipline, type DisciplineKey } from '@/lib/discipline'

/** Same source and version pin the PMU front-end uses for discipline artwork. */
const ICON_BASE = 'https://pmuc-bucket.nyc3.digitaloceanspaces.com'
const ICON_VERSION = '0.0.0-6f8f221'

const REMOTE_NAME: Partial<Record<DisciplineKey, string>> = {
  flat: 'plat',
  trot: 'trot',
  harness: 'attele',
  mounted: 'monte',
  hurdles: 'haies',
  steeplechase: 'steeple',
}

const PATHS: Record<string, React.ReactNode> = {
  // Speed lines over an open track
  flat: (
    <>
      <path d="M3 8h9M3 12h14M3 16h9" />
      <path d="m17 8 4 4-4 4" />
    </>
  ),
  // Sulky wheel with shafts (broad trot classification)
  trot: (
    <>
      <circle cx="9" cy="15" r="4" />
      <path d="M13 15h8M9 11V6" />
    </>
  ),
  harness: (
    <>
      <circle cx="9" cy="15" r="4" />
      <path d="M13 15h8M9 11V6M13 9l-4 2" />
    </>
  ),
  // Stirrup
  mounted: (
    <>
      <path d="M12 3v4" />
      <path d="M7 11a5 5 0 0 1 10 0v5a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />
    </>
  ),
  // Low hurdle
  hurdles: (
    <>
      <path d="M5 20V8M19 20V8M5 11h14M5 15h14" />
    </>
  ),
  // Tall fence over water
  steeplechase: (
    <>
      <path d="M6 15V4M18 15V4M6 7h12M6 11h12" />
      <path d="M2 19c2-2 3 2 5 0s3 2 5 0 3 2 5 0 3 2 5 0" />
    </>
  ),
  unknown: (
    <>
      <path d="M5 21V4M5 4h13l-3 4 3 4H5" />
    </>
  ),
}

export function DisciplineIcon({ code, className }: { code?: string | null; className?: string }) {
  const key = normalizeDiscipline(code)
  const remote = REMOTE_NAME[key]
  const [failed, setFailed] = useState(false)

  if (remote && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`${ICON_BASE}/${remote}.svg?v=${ICON_VERSION}`}
        alt=""
        aria-hidden
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cn('object-contain dark:invert', className)}
      />
    )
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {PATHS[key]}
    </svg>
  )
}
