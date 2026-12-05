import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { formatGregorian, formatJalali, toGregorian, type JalaliDate } from '../../data/festivals/calendar'
import type { FestivalSummary } from '../../data/festivals/types'
import { tehranToday, upcoming, type Occurrence } from '../../data/festivals/upcoming'
import { fa } from '../../lib/format'
import { FestivalIcon } from './FestivalIcon'

/** Iran has kept UTC+3:30 all year since 1402 (2022). */
const TEHRAN_OFFSET_MS = 3.5 * 3600_000

/** When the celebration begins, as an instant: midnight in Tehran, or dusk (18:00) for the night feasts. */
export function startInstant(o: Occurrence): number {
  const g = toGregorian(o.start)
  const night = o.festival.date.kind === 'night-before' || o.festival.date.kind === 'last-wednesday-eve'
  return Date.UTC(g.y, g.m - 1, g.d, night ? 18 : 0) - TEHRAN_OFFSET_MS
}

function useNow(tick: number) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), tick)
    return () => window.clearInterval(id)
  }, [tick])
  return now
}

const UNITS = [['روز', 86_400_000], ['ساعت', 3_600_000], ['دقیقه', 60_000], ['ثانیه', 1000]] as const

/** A live countdown to the next festival, and the three after it. Everything time-dependent renders after
 * hydration; the server paints a quiet placeholder of the same size. */
export function NextFestival({ items }: { items: readonly FestivalSummary[] }) {
  const now = useNow(1000)
  const today: JalaliDate | null = now === null ? null : tehranToday(new Date(now))
  const list = today ? upcoming(items, today).filter((o) => startInstant(o) > now! - 86_400_000) : []
  const next = list[0]
  const left = next ? Math.max(0, startInstant(next) - now!) : 0
  const parts = UNITS.map(([label, ms], i) => [label, Math.floor(left / ms) % (i === 0 ? Infinity : i === 1 ? 24 : 60)] as const)
  const live = next !== undefined && left === 0

  return (
    <section aria-labelledby="next-h" className="fest-next glass relative overflow-hidden rounded-[2rem] p-6 md:p-10" style={{ ['--c' as string]: next?.festival.accent ?? '#d9b45a' }}>
      <div className="fest-next-glow" aria-hidden="true" />
      <div className="relative grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
        <div>
          <p className="text-sm font-bold text-turquoise-soft">جشن پیش رو</p>
          {next ? (
            <>
              <h2 id="next-h" className="mt-2 flex items-center gap-4 text-4xl font-black md:text-5xl">
                <FestivalIcon name={next.festival.icon} className="size-14 shrink-0 md:size-16" />
                <Link to="/festivals/$slug" params={{ slug: next.festival.slug }} className="text-ivory hover:text-gold-bright">{next.festival.name}</Link>
              </h2>
              <p className="mt-3 text-ivory/70">
                {formatJalali(next.start, true)}، حدود {formatGregorian(toGregorian(next.start), true)}
              </p>
              <p className="mt-2 text-sm leading-7 text-ivory/60">{next.festival.tagline}</p>
              {live
                ? <p className="mt-6 text-3xl font-black text-gold-bright">امروز جشن است!</p>
                : (
                  <dl className="mt-6 grid max-w-md grid-cols-4 gap-2" aria-label="زمان مانده">
                    {parts.map(([label, n]) => (
                      <div key={label} className="flex flex-col-reverse rounded-2xl border border-gold/20 bg-night/50 px-2 py-3 text-center">
                        <dt className="mt-1 text-xs text-ivory/55">{label}</dt>
                        <dd className="fest-digit text-3xl font-black tabular-nums text-gold-bright md:text-4xl">{fa(n)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
            </>
          ) : (
            <>
              <h2 id="next-h" className="mt-2 text-4xl font-black text-ivory md:text-5xl">…</h2>
              <div className="mt-6 h-[5.5rem] max-w-md rounded-2xl border border-gold/10" aria-hidden="true" />
            </>
          )}
        </div>
        <div>
          <p className="text-sm font-bold text-ivory/60">پس از آن</p>
          <ol className="mt-3 grid gap-2">
            {(list.length ? list.slice(1, 4) : [null, null, null]).map((o, i) => (
              <li key={o?.festival.slug ?? i}>
                {o ? (
                  <Link to="/festivals/$slug" params={{ slug: o.festival.slug }} className="fest-row flex min-h-14 items-center gap-3 rounded-2xl border border-gold/10 bg-night/40 px-4 py-2 hover:border-gold/50" style={{ ['--c' as string]: o.festival.accent }}>
                    <FestivalIcon name={o.festival.icon} className="size-9 shrink-0" />
                    <span className="min-w-0 flex-1"><span className="block font-black text-ivory">{o.festival.name}</span><span className="text-xs text-ivory/55">{formatJalali(o.start)}</span></span>
                    <span className="text-sm font-bold text-gold">{o.days === 0 ? 'امروز' : `${fa(o.days)} روز دیگر`}</span>
                  </Link>
                ) : <div className="h-14 rounded-2xl border border-gold/10" aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/** «۴۲ روز دیگر» for one festival, after hydration; nothing on the server. */
export function DaysLeft({ festival }: { festival: FestivalSummary }) {
  const now = useNow(60_000)
  if (now === null || festival.date.kind === 'many') return null
  const [o] = upcoming([festival], tehranToday(new Date(now)))
  if (!o) return null
  return (
    <p className="fest-days inline-flex items-center gap-2 rounded-full border border-gold/30 bg-night/60 px-4 py-1.5 text-sm font-bold text-gold-bright backdrop-blur">
      <span className="fest-pulse" aria-hidden="true" />
      <span>{o.days === 0 ? 'امروز' : `${fa(o.days)} روز دیگر`}</span>
      <span className="font-normal text-ivory/60">({formatJalali(o.start, true)})</span>
    </p>
  )
}
