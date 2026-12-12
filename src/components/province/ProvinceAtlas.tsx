import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { cityPath, CITIES_PATH } from '../../data/cities'
import { CENSUS_YEAR, provincePath } from '../../data/provinces'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { ease, frame, FULL_VIEW, mix, nameLines, nameTier, placeCities, project, type Box } from '../../lib/province/atlas'
import { fa } from '../../lib/format'
import { listProvinceCities, type AtlasCity, type ProvinceSummary } from '../../server/provincesApi'

const num = (n: number) => n.toLocaleString('fa-IR')
const viewBox = (b: Box) => b.map((n) => n.toFixed(1)).join(' ')
const SHADES = ['#15285a', '#1a3069', '#122250', '#1c3470']
const SEAS: { name: string; at: [lon: number, lat: number] }[] = [
  { name: 'دریای کاسپین', at: [51.4, 38.25] },
  { name: 'خلیج فارس', at: [50.6, 27.35] },
  { name: 'دریای عمان', at: [59.6, 24.85] },
]
const MERIDIANS = [45, 50, 55, 60]
const PARALLELS = [25, 30, 35, 40]
const CHIPS_SHOWN = 24
const ZOOM_MS = 520

type Cities = AtlasCity[] | 'failed'

/** The map of Iran on /provinces: 31 provinces to pick from; a picked province comes close and shows its cities, each a link to its page.
 * Without JavaScript every province is a plain link to its page. */
export function ProvinceAtlas({ list }: { list: ProvinceSummary[] }) {
  const [sel, setSel] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  /** touch: a first tap on an unnamed dot shows its name, a second tap opens the city */
  const [armed, setArmed] = useState<string | null>(null)
  const [cities, setCities] = useState<Record<string, Cities>>({})
  /** one screen pixel in map units, at the full view */
  const [unit, setUnit] = useState(PROVINCE_MAP.width / 640)
  const svg = useRef<SVGSVGElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const shown = useRef<Box>(FULL_VIEW)
  const raf = useRef(0)
  const bySlug = useMemo(() => new Map(list.map((p) => [p.slug, p])), [list])
  const picked = sel ? bySlug.get(sel) ?? null : null
  const target: Box = picked ? frame(PROVINCE_SHAPES[picked.slug].box) : FULL_VIEW
  const zoom = target[2] / PROVINCE_MAP.width
  const px = unit * zoom

  useEffect(() => {
    const el = svg.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => { if (el.clientWidth > 0) setUnit(PROVINCE_MAP.width / el.clientWidth) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // the window glides from where it is to the picked province
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const from = shown.current, to = target
    cancelAnimationFrame(raf.current)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || from.every((n, i) => Math.abs(n - to[i]) < 0.5)) { shown.current = to; el.setAttribute('viewBox', viewBox(to)); return }
    const t0 = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ZOOM_MS)
      shown.current = mix(from, to, ease(t))
      el.setAttribute('viewBox', viewBox(shown.current))
      if (t < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel])

  useEffect(() => {
    if (!sel || cities[sel]) return
    let live = true
    listProvinceCities({ data: sel }).then(
      (rows) => { if (live) setCities((c) => ({ ...c, [sel]: rows })) },
      () => { if (live) setCities((c) => ({ ...c, [sel]: 'failed' })) },
    )
    return () => { live = false }
  }, [sel, cities])

  const close = useCallback(() => { setSel(null); setArmed(null) }, [])
  useEffect(() => {
    if (!sel) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [sel, close])

  /** First click picks the province; a click on the picked one (or with a modifier key) follows the link to its page. */
  const pick = (slug: string) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || sel === slug) return
    e.preventDefault()
    setSel(slug)
    setHover(null)
    setArmed(null)
    // keyboard readers land on the province's name; pointer users stay where they are
    if (e.detail === 0) requestAnimationFrame(() => title.current?.focus({ preventScroll: true }))
  }

  const rows = sel ? cities[sel] : undefined
  const dots = useMemo(() => {
    if (!sel || !Array.isArray(rows)) return []
    return placeCities(rows.map((c) => { const [x, y] = project(c.lon, c.lat); return { slug: c.slug, name: c.name, x, y, pop: c.pop } }), px)
  }, [sel, rows, px])
  const glow = hover ?? sel
  const hinted = hover && hover !== sel ? bySlug.get(hover) : null
  const total = list.reduce((s, p) => s + p.cities, 0)

  return (
    <section className="atlas" aria-label="نقشهٔ استان‌های ایران" data-atlas={sel ?? 'iran'}>
      <div className="atlas-map">
        <svg ref={svg} viewBox={viewBox(FULL_VIEW)} className="atlas-svg" role="group" aria-label="نقشهٔ ایران؛ هر استان یک پیوند است" data-zoomed={sel ? '' : undefined} style={{ direction: 'rtl' }}>
          <defs>
            <radialGradient id="atlas-sea" cx="48%" cy="46%" r="75%"><stop offset="0" stopColor="#0f1f4b" /><stop offset="1" stopColor="#070d1f" /></radialGradient>
            <linearGradient id="atlas-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2d68b" stopOpacity=".5" /><stop offset="1" stopColor="#d9b45a" stopOpacity=".22" /></linearGradient>
          </defs>
          <rect width={PROVINCE_MAP.width} height={PROVINCE_MAP.height} fill="url(#atlas-sea)" />
          <g className="atlas-grid" aria-hidden="true">
            {MERIDIANS.map((lon) => { const [x] = project(lon, 0); return <line key={lon} x1={x} x2={x} y1="0" y2={PROVINCE_MAP.height} /> })}
            {PARALLELS.map((lat) => { const [, y] = project(0, lat); return <line key={lat} y1={y} y2={y} x1="0" x2={PROVINCE_MAP.width} /> })}
          </g>
          <g className="atlas-seas" aria-hidden="true">
            {SEAS.map((s) => { const [x, y] = project(...s.at); return <text key={s.name} x={x} y={y} textAnchor="middle">{s.name}</text> })}
          </g>
          <g className="atlas-rose" aria-hidden="true" transform="translate(84 668)">
            <path d="M0-34 7-7 34 0 7 7 0 34-7 7-34 0-7-7z" />
            <path d="M0-20 14-14 20 0 14 14 0 20-14 14-20 0-14-14z" transform="rotate(22.5)" />
            <text y="-40" textAnchor="middle">شمال</text>
          </g>
          <g className="atlas-lands">
            {list.map((p, i) => (
              <a key={p.slug} href={provincePath(p.slug)} aria-label={`استان ${p.name}`} data-province-shape={p.slug} aria-current={sel === p.slug ? 'true' : undefined}
                onClick={pick(p.slug)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(p.slug) }} onPointerLeave={() => setHover(null)} onFocus={() => setHover(p.slug)} onBlur={() => setHover(null)}>
                <path d={PROVINCE_SHAPES[p.slug].d} fill={sel === p.slug ? 'url(#atlas-gold)' : SHADES[i % SHADES.length]} />
              </a>
            ))}
          </g>
          {glow && <path className="atlas-glow" d={PROVINCE_SHAPES[glow].d} />}
          <g className="atlas-names" aria-hidden="true">
            {list.map((p) => {
              if (sel === p.slug) return null
              const shape = PROVINCE_SHAPES[p.slug]
              const [x, y] = shape.at
              if (sel && (x < target[0] || x > target[0] + target[2] || y < target[1] || y > target[1] + target[3])) return null
              const lines = nameLines(p.name)
              const size = sel ? 12 * px : undefined
              return (
                <text key={p.slug} x={x} y={y} textAnchor="middle" className={`is-${nameTier(p.name, shape.box)}`} style={size ? { fontSize: size } : undefined}>
                  {lines.map((l, i) => <tspan key={l} x={x} dy={i === 0 ? `${lines.length === 1 ? 0.35 : -0.25}em` : '1.25em'}>{l}</tspan>)}
                </text>
              )
            })}
          </g>
          {!sel && (
            <g className="atlas-seats" aria-hidden="true">
              {list.map((p) => { if (!p.seat) return null; const [x, y] = project(p.seat.lon, p.seat.lat); return <circle key={p.slug} cx={x} cy={y} r="3.4" /> })}
            </g>
          )}
          {sel && dots.length > 0 && (
            <g className="atlas-cities" key={sel}>
              {/* unnamed dots first, so a name is never under a dot */}
              {[...dots].reverse().map((c) => (
                <a key={c.slug} href={cityPath(c.slug)} aria-label={`شهر ${c.name}`} data-city-dot={c.slug} className={[c.label ? 'has-name' : '', armed === c.slug ? 'is-armed' : ''].join(' ').trim() || undefined}
                  onClick={(e) => { if (!c.label && armed !== c.slug && matchMedia('(hover: none)').matches) { e.preventDefault(); setArmed(c.slug) } }}>
                  <circle className="atlas-hit" cx={c.x} cy={c.y} r={11 * px} />
                  <circle className="atlas-dot" cx={c.x} cy={c.y} r={c.r} strokeWidth={px} />
                  {c.label
                    ? <text x={c.label.x} y={c.label.y} textAnchor={c.label.anchor} style={{ fontSize: 11.5 * px, strokeWidth: 3 * px }}>{c.name}</text>
                    : <text className="atlas-hint" x={c.x} y={c.y - c.r - 5 * px} textAnchor="middle" style={{ fontSize: 12.5 * px, strokeWidth: 4 * px }}>{c.name}</text>}
                </a>
              ))}
            </g>
          )}
        </svg>
        {sel && <button type="button" className="atlas-back" onClick={close} data-atlas-back><span aria-hidden="true">›</span> همهٔ ایران</button>}
        <p className="atlas-tip" aria-hidden="true" data-on={hinted ? '' : undefined}>{hinted ? <>استان {hinted.name} <span>مرکز: {hinted.capital}</span></> : ' '}</p>
      </div>

      <aside className="atlas-panel" aria-live="polite">
        {picked ? (
          <div key={picked.slug} className="atlas-card" data-atlas-panel={picked.slug}>
            <p className="atlas-kicker">استان</p>
            <h2 ref={title} tabIndex={-1} className="atlas-name">{picked.name}</h2>
            <dl className="atlas-facts">
              <div><dt>مرکز</dt><dd>{picked.capital}</dd></div>
              <div><dt>جمعیت</dt><dd>{num(picked.population)}</dd><small>سرشماری {CENSUS_YEAR.fa}</small></div>
              <div><dt>مساحت</dt><dd>{num(picked.area)}</dd><small>کیلومتر مربع</small></div>
            </dl>
            <a className="atlas-go" href={provincePath(picked.slug)} data-atlas-go>صفحهٔ استان {picked.name} <span aria-hidden="true">←</span></a>
            <h3 className="atlas-h">شهرهای این استان{Array.isArray(rows) && <small>{fa(rows.length)} شهر</small>}</h3>
            {rows === undefined && <p className="atlas-note" role="status">شهرها دارند می‌آیند…</p>}
            {rows === 'failed' && <p className="atlas-note" role="status">فهرست شهرها نیامد. می‌توانی <a href={CITIES_PATH}>نام شهر را جست‌وجو کنی</a>.</p>}
            {Array.isArray(rows) && rows.length === 0 && <p className="atlas-note">برای این استان هنوز شهری روی نقشه نیست.</p>}
            {Array.isArray(rows) && rows.length > 0 && (
              <>
                <ul className="atlas-chips">{rows.slice(0, CHIPS_SHOWN).map((c) => <li key={c.slug}><a href={cityPath(c.slug)} data-city-chip={c.slug}>{c.name}</a></li>)}</ul>
                {rows.length > CHIPS_SHOWN && (
                  <details className="atlas-more">
                    <summary>{fa(rows.length - CHIPS_SHOWN)} شهر دیگر</summary>
                    <ul className="atlas-chips">{rows.slice(CHIPS_SHOWN).map((c) => <li key={c.slug}><a href={cityPath(c.slug)} data-city-chip={c.slug}>{c.name}</a></li>)}</ul>
                  </details>
                )}
              </>
            )}
            <button type="button" className="atlas-reset" onClick={close}>بازگشت به نقشهٔ ایران</button>
          </div>
        ) : (
          <div className="atlas-card atlas-intro">
            <p className="atlas-kicker">نقشهٔ ایران</p>
            <h2 className="atlas-name">از کدام استان شروع کنیم؟</h2>
            <p className="atlas-p">روی یک استان بزن. نقشه به همان استان نزدیک می‌شود و شهرهایش را نشان می‌دهد. بعد هر شهر را که خواستی باز کن.</p>
            <dl className="atlas-facts is-two">
              <div><dt>استان</dt><dd>{fa(list.length)}</dd></div>
              <div><dt>شهر روی نقشه</dt><dd>{num(total)}</dd></div>
            </dl>
            <a className="atlas-go is-quiet" href={CITIES_PATH}>نام شهرت را بنویس و پیدایش کن <span aria-hidden="true">←</span></a>
          </div>
        )}
      </aside>

      <p className="atlas-credit">مرز استان‌ها از geoBoundaries و داده‌های <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer" target="_blank">OpenStreetMap</a> است (© مشارکت‌کنندگان OpenStreetMap، پروانهٔ ODbL). جای شهرها از ویکی‌داده است.</p>
    </section>
  )
}
