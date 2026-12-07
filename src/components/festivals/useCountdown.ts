/* The clock behind every festival countdown (the landing page's and the Telegram Mini App's): which festivals come
 * next as seen from Tehran, and how long until the first. Time-dependent, so it is known only after hydration. */
import { useEffect, useState } from 'react'
import { toGregorian, type JalaliDate } from '../../data/festivals/calendar'
import type { FestivalSummary } from '../../data/festivals/types'
import { tehranToday, upcoming, type Occurrence } from '../../data/festivals/upcoming'

/** Iran has kept UTC+3:30 all year since 1402 (2022). */
const TEHRAN_OFFSET_MS = 3.5 * 3600_000

/** When the celebration begins, as an instant: midnight in Tehran, or dusk (18:00) for the night feasts. */
export function startInstant(o: Occurrence): number {
  const g = toGregorian(o.start)
  const night = o.festival.date.kind === 'night-before' || o.festival.date.kind === 'last-wednesday-eve'
  return Date.UTC(g.y, g.m - 1, g.d, night ? 18 : 0) - TEHRAN_OFFSET_MS
}

export function useNow(tick: number) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), tick)
    return () => window.clearInterval(id)
  }, [tick])
  return now
}

export const UNITS = [['روز', 86_400_000], ['ساعت', 3_600_000], ['دقیقه', 60_000], ['ثانیه', 1000]] as const

/** days / hours / minutes / seconds left, each with its Persian label */
export function countdownParts(left: number) {
  return UNITS.map(([label, ms], i) => [label, Math.floor(left / ms) % (i === 0 ? Infinity : i === 1 ? 24 : 60)] as const)
}

export interface Countdown { list: Occurrence[]; next: Occurrence | undefined; left: number; live: boolean; parts: ReturnType<typeof countdownParts> }

/** The festivals still ahead (a feast that began within the last day still counts) and the countdown to the first. */
export function useFestivalCountdown(items: readonly FestivalSummary[], tick = 1000): Countdown | null {
  const now = useNow(tick)
  if (now === null) return null
  const today: JalaliDate = tehranToday(new Date(now))
  const list = upcoming(items, today).filter((o) => startInstant(o) > now - 86_400_000)
  const next = list[0]
  const left = next ? Math.max(0, startInstant(next) - now) : 0
  return { list, next, left, live: next !== undefined && left === 0, parts: countdownParts(left) }
}
