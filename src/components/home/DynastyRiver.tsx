import { Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Overview } from '../../server/api'
import { eraNames, fa, range } from '../../lib/format'
import { RIVER_NOW, RIVER_TICKS, eraBands, packLanes, riverPos } from './riverLayout'

type Dyn = Overview['dynasties'][number]

/** One colour per era: the bands, the era chips and the preview kicker share it. */
export const ERA_COLORS: Record<string, string> = {
  ancient: '#d9b45a', classical: '#d0566b', medieval: '#2ec4b6', 'early-modern': '#7c8cf0', modern: '#7cc68f',
}
const tickLabel = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)
const years = (d: Dyn) => (d.end ?? RIVER_NOW) - d.start

/**
 * The homepage river: every dynasty as a bar whose length is its duration on a piecewise time scale, stacked in
 * lanes where reigns overlap, over colour-coded era bands. Hover, focus or a first tap shows a preview; arrow keys
 * walk the dynasties in time order. Earliest is on the right, as Persian reads.
 */
export function DynastyRiver({ dynasties, initial = 'achaemenids' }: { dynasties: Dyn[]; initial?: string }) {
  const eras = Object.keys(eraNames)
  const { placed, lanes } = useMemo(() => packLanes(dynasties), [dynasties])
  const bands = useMemo(() => eraBands(dynasties, eras), [dynasties]) // eslint-disable-line react-hooks/exhaustive-deps
  const order = useMemo(() => placed.map((p) => p.item), [placed])
  const [active, setActive] = useState(() => (dynasties.some((d) => d.slug === initial) ? initial : dynasties[0]?.slug ?? ''))
  const d = order.find((x) => x.slug === active) ?? order[0]
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const pointer = useRef<string>('mouse')

  // Bars grow in once when the river first scrolls into view; without JS (or with reduced motion) they simply show.
  useEffect(() => {
    const el = rootRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.dataset.armed = ''
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.inview = ''; io.disconnect() } }, { threshold: 0.25 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const focusBar = (slug: string) => {
    const bar = rootRef.current?.querySelector<HTMLElement>(`[data-bar="${slug}"]`)
    bar?.focus()
    bar?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const onKey = (e: KeyboardEvent, i: number) => {
    // RTL: left is later, right is earlier
    const next = { ArrowLeft: i + 1, ArrowRight: i - 1, Home: 0, End: order.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const t = order[Math.max(0, Math.min(order.length - 1, next))]
    setActive(t.slug)
    focusBar(t.slug)
  }
  const jumpToEra = (from: number) => {
    const s = scrollRef.current
    if (!s) return
    // scrollLeft is negative in RTL scrolling containers
    s.scrollTo({ left: -from * s.scrollWidth + 16, behavior: 'smooth' })
  }

  return (
    <div ref={rootRef} className="river">
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="رفتن به دوران">
        {bands.map((b) => (
          <button key={b.era} type="button" onClick={() => jumpToEra(b.from)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ivory/15 bg-ivory/[.04] px-4 text-sm text-ivory/85 transition-colors hover:border-[var(--c)] hover:text-ivory"
            style={{ '--c': ERA_COLORS[b.era] } as CSSProperties}>
            <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: ERA_COLORS[b.era] }} />
            {eraNames[b.era]}
          </button>
        ))}
      </div>

      <div ref={scrollRef} className="river-scroll mt-6" tabIndex={-1}>
        <div className="river-canvas" style={{ '--lanes': lanes } as CSSProperties}>
          {bands.map((b) => (
            <div key={b.era} aria-hidden="true" className="river-band" style={{ insetInlineStart: `${b.from * 100}%`, width: `${(b.to - b.from) * 100}%`, '--c': ERA_COLORS[b.era] } as CSSProperties}>
              <Link to="/era/$slug" params={{ slug: b.era }} tabIndex={-1} className="river-band-label">{eraNames[b.era]}</Link>
            </div>
          ))}
          <ol className="river-lanes" aria-label="دودمان‌ها به ترتیب زمان">
            {placed.map(({ item, lane, from, width }, i) => (
              <li key={item.slug} className="contents">
                <Link to="/dynasty/$slug" params={{ slug: item.slug }} data-bar={item.slug}
                  aria-label={`${item.name}، ${range(item.start, item.end)}`}
                  aria-current={active === item.slug ? 'true' : undefined}
                  onPointerDown={(e) => { pointer.current = e.pointerType }}
                  onMouseEnter={() => setActive(item.slug)}
                  onFocus={() => setActive(item.slug)}
                  onKeyDown={(e) => onKey(e, i)}
                  onClick={(e) => { if (pointer.current === 'touch' && active !== item.slug) { e.preventDefault(); setActive(item.slug) } }}
                  className="river-bar"
                  style={{ insetInlineStart: `${from * 100}%`, width: `${width * 100}%`, top: `calc(${lane} * var(--lane-h))`, '--c': item.accent, '--i': i } as CSSProperties}>
                  <span className="river-bar-name">{item.name}</span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="river-axis" aria-hidden="true">
            {RIVER_TICKS.map((y) => (
              <span key={y} className="river-tick" style={{ insetInlineStart: `${riverPos(y) * 100}%` }}>{tickLabel(y)}</span>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-ivory/50">مقیاس زمان یکنواخت نیست: هزاره‌های کهن فشرده‌تر و سده‌های اخیر بازتر کشیده شده‌اند. <span className="md:hidden">برای دیدن همه، نوار را به پهلو بلغزانید.</span></p>

      {d && (
        <div aria-live="polite" className="river-preview glass mt-6 rounded-3xl p-5 md:p-7" style={{ '--c': d.accent, '--e': ERA_COLORS[d.era] } as CSSProperties}>
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
            <div className="min-w-0">
              <p className="text-sm font-bold" style={{ color: ERA_COLORS[d.era] }}>{eraNames[d.era]}</p>
              <h3 className="mt-1 text-3xl md:text-4xl font-black leading-[1.4]">{d.name}</h3>
              <p dir="ltr" className="text-right text-sm text-ivory/50">{d.latin}</p>
              <p className="read mt-3 text-ivory/80 line-clamp-3">{d.summary}</p>
            </div>
            <dl className="grid grid-cols-3 gap-2 md:w-72">
              <div className="rounded-2xl bg-ivory/[.05] p-3 text-center"><dt className="text-[0.7rem] text-ivory/55">دوره</dt><dd className="mt-1 text-sm font-bold text-gold-bright">{range(d.start, d.end)}</dd></div>
              <div className="rounded-2xl bg-ivory/[.05] p-3 text-center"><dt className="text-[0.7rem] text-ivory/55">مدت</dt><dd className="mt-1 text-sm font-bold">{fa(years(d))} سال</dd></div>
              <div className="rounded-2xl bg-ivory/[.05] p-3 text-center"><dt className="text-[0.7rem] text-ivory/55">فرمانروا</dt><dd className="mt-1 text-sm font-bold">{fa(d.rulers.length)}</dd></div>
            </dl>
          </div>
          {d.rulers.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label={`چند فرمانروای ${d.name}`}>
              {d.rulers.slice(0, 6).map((r) => (
                <li key={r.id}><Link to="/king/$slug" params={{ slug: r.id }} className="inline-flex min-h-11 items-center rounded-full border border-gold/20 bg-ivory/[.03] px-4 text-sm hover:border-gold hover:text-gold-bright">{r.name}</Link></li>
              ))}
              {d.rulers.length > 6 && <li className="inline-flex min-h-11 items-center px-2 text-sm text-ivory/55">و {fa(d.rulers.length - 6)} تن دیگر</li>}
            </ul>
          )}
          <Link to="/dynasty/$slug" params={{ slug: d.slug }} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-bold text-night transition-all hover:gap-4" style={{ background: `linear-gradient(90deg, #d9b45a, ${d.accent})` }}>
            صفحهٔ کامل {d.name} <span aria-hidden="true">←</span>
          </Link>
        </div>
      )}
    </div>
  )
}
