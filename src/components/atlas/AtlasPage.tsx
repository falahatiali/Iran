import { Link } from '@tanstack/react-router'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { BASEMAP, LAND_PATH } from '../../data/basemap'
import { activeAt, coveringAt, NOW, standsIn, yearRange, type AtlasDynasty, type AtlasRuler } from '../../lib/atlas/atlas'
import { searchCities, type CityIndexRow } from '../../lib/city/search'
import { fa, year as fmtYear } from '../../lib/format'
import './atlas.css'

type Dyn = AtlasDynasty & { rulers: AtlasRuler[] }

const CITY_KEY = 'iiraan-mycity'
interface MyCity { slug: string; name: string; lat: number; lon: number }

const project = ([lon, lat]: [number, number]): [number, number] => {
  const k = (BASEMAP.scale * Math.PI) / 180
  return [BASEMAP.width / 2 + (lon - BASEMAP.center[0]) * k, BASEMAP.height / 2 - (lat - BASEMAP.center[1]) * k]
}
const pathOf = (extent: [number, number][]) => 'M' + extent.map((p) => project(p).map((n) => n.toFixed(1)).join(' ')).join('L') + 'Z'

let indexPromise: Promise<CityIndexRow[]> | null = null
const loadIndex = () => (indexPromise ??= fetch('/data/cities-index.json').then((r) => {
  if (!r.ok) throw new Error(String(r.status))
  return r.json() as Promise<{ cities: CityIndexRow[] }>
}).then((d) => d.cities))

function readCity(): MyCity | null {
  try {
    const v = JSON.parse(localStorage.getItem(CITY_KEY) ?? 'null') as MyCity | null
    return v && typeof v.slug === 'string' && Number.isFinite(v.lat) && Number.isFinite(v.lon) ? v : null
  } catch { return null }
}

function CityPicker({ city, onPick }: { city: MyCity | null; onPick: (c: MyCity | null) => void }) {
  const id = useId()
  const [q, setQ] = useState('')
  const [rows, setRows] = useState<CityIndexRow[] | null>(null)
  const hits = rows && q.trim() ? searchCities(rows, q, 6) : []
  const bySlug = (slug: string) => rows?.find((r) => r[0] === slug)
  return (
    <div className="at-city">
      <label htmlFor={id}>شهر من</label>
      {city ? (
        <p>
          <Link to="/city/$slug" params={{ slug: city.slug }}>{city.name}</Link>{' '}
          <button type="button" className="at-link" onClick={() => onPick(null)}>برداشتن</button>
        </p>
      ) : (
        <>
          <input id={id} type="search" value={q} autoComplete="off" placeholder="مثلاً: شیراز"
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => { if (!rows) loadIndex().then(setRows, () => {}) }} />
          {hits.length > 0 && (
            <ul>
              {hits.map((h) => {
                const row = bySlug(h.slug)
                const lat = row?.[5], lon = row?.[6]
                if (lat == null || lon == null) return null
                return <li key={h.slug}><button type="button" onClick={() => { onPick({ slug: h.slug, name: h.name, lat, lon }); setQ('') }}>{h.name}{h.province ? ` · ${h.province}` : ''}</button></li>
              })}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

export function AtlasPage({ dynasties }: { dynasties: Dyn[] }) {
  const [min] = useMemo(() => yearRange(dynasties), [dynasties])
  const [y, setY] = useState(-550)
  const [playing, setPlaying] = useState(false)
  const [city, setCity] = useState<MyCity | null>(null)
  const [canPlay, setCanPlay] = useState(false)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  const sliderId = useId()

  useEffect(() => {
    setCity(readCity())
    setCanPlay(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  const pick = (c: MyCity | null) => {
    setCity(c)
    try { if (c) localStorage.setItem(CITY_KEY, JSON.stringify(c)); else localStorage.removeItem(CITY_KEY) } catch { /* private mode */ }
  }

  useEffect(() => { if (playing && y >= NOW) setPlaying(false) }, [playing, y])
  useEffect(() => {
    if (!playing) return
    timer.current = setInterval(() => setY((v) => Math.min(NOW, v + 10)), 120)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [playing])

  const active = activeAt(dynasties, y)
  const drawn = active.filter((d) => d.extent)
  const covering = city ? coveringAt(dynasties, y, [city.lon, city.lat]) : []
  const pin = city ? project([city.lon, city.lat]) : null

  return (
    <div className="at mx-auto max-w-5xl px-4 py-12">
      <header>
        <p className="at-kicker">اطلس زمان</p>
        <h1 className="at-h1">ایران در هر سال چه شکلی بود؟</h1>
        <p className="at-lede">لغزنده را حرکت بده و ببین کدام دودمان‌ها در آن سال بر پا بودند. مرزها را خودمان ساده کشیده‌ایم و دقیق نیستند. هر کجا برای دودمانی نقشه نداریم، فقط نامش را در فهرست می‌آوریم.</p>
      </header>

      <div className="at-controls">
        <label htmlFor={sliderId} className="at-year">{fmtYear(y, { circa: false })}</label>
        <input id={sliderId} type="range" min={min} max={NOW} step={1} value={y} onChange={(e) => { setPlaying(false); setY(+e.target.value) }}
          aria-valuetext={fmtYear(y, { circa: false })} />
        {canPlay && <button type="button" className="at-btn" onClick={() => { if (y >= NOW) setY(min); setPlaying((p) => !p) }}>{playing ? 'ایست' : 'پخش'}</button>}
      </div>

      <figure className="at-map">
        <svg viewBox={`0 0 ${BASEMAP.width} ${BASEMAP.height}`} role="img" aria-label={`نقشهٔ تقریبی دودمان‌های سال ${fmtYear(y, { circa: false })}`}>
          <rect width="100%" height="100%" fill="#0a1636" />
          <path d={LAND_PATH} fill="#1b2a52" stroke="#d9b45a" strokeOpacity=".25" strokeWidth=".6" />
          {drawn.map((d) => <path key={d.slug} d={pathOf(d.extent!)} fill={d.accent} fillOpacity={0.3} stroke={d.accent} strokeWidth={1.5} strokeLinejoin="round" />)}
          {pin && <g><circle cx={pin[0]} cy={pin[1]} r="4" fill="#f2d68b" stroke="#0a1636" strokeWidth="1.5" /><text x={pin[0] + 7} y={pin[1] - 7} fill="#f2d68b" fontSize="12">{city!.name}</text></g>}
        </svg>
        <figcaption>گسترهٔ تقریبی و ساده‌شده (طرح ویراستاری). خطوط ساحلی: Natural Earth (مالکیت عمومی).</figcaption>
      </figure>

      <CityPicker city={city} onPick={pick} />
      {city && (
        <p className="at-where" aria-live="polite">
          {covering.length
            ? `در سال ${fmtYear(y, { circa: false })}، ${city.name} درون گسترهٔ تقریبی ${covering.map((d) => d.name).join(' و ')} بود. مرزها ساده‌اند و ممکن است چند کیلومتر جابه‌جا باشند.`
            : `برای سال ${fmtYear(y, { circa: false })} نقشه‌ای نداریم که ${city.name} در آن باشد. ممکن است دودمانی بر آن فرمان رانده باشد که گسترهٔ آن را نکشیده‌ایم.`}
        </p>
      )}

      <section className="at-list" aria-live="polite">
        <h2>در این سال</h2>
        {active.length === 0 ? <p>دودمانی در دادهٔ ما برای این سال نیست.</p> : (
          <ul>
            {active.map((d) => {
              const ruling = d.rulers.filter((r) => standsIn(r, y))
              return (
                <li key={d.slug}>
                  <span className="at-dot" style={{ background: d.accent }} aria-hidden="true" />
                  <div>
                    <Link to="/dynasty/$slug" params={{ slug: d.slug }}>{d.name}</Link>
                    {!d.extent && <small> · بدون نقشه</small>}
                    {ruling.length > 0 && (
                      <p>{ruling.map((r, i) => <span key={r.id}>{i > 0 && '، '}<Link to="/king/$slug" params={{ slug: r.id }}>{r.name}</Link></span>)}</p>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        <p className="at-foot">{fa(drawn.length)} نقشه از {fa(active.length)} دودمان. تاریخ‌های پیش از {fa(560)} پ.م. تقریبی‌اند.</p>
      </section>
    </div>
  )
}
