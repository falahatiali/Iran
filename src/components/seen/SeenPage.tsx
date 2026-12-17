/* «چند درصد ایران را دیده‌ای؟»: the reader taps the provinces they have been to (a second tap: lived there) and ticks
 * the World Heritage properties they have seen; the page counts as they go and draws a card of their own map to
 * send. Nothing is stored on the server: the map lives in this browser and inside the shared link. Numbers and the
 * code: lib/seen/model.ts; steps go to the step log as `iran-seen`. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ERA_ORDER, HERITAGE } from '../../data/heritage'
import { provincePath, provinces } from '../../data/provinces'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { cleanName, NAME_MAX } from '../../lib/birthday/cardName'
import { fa } from '../../lib/format'
import { nameLines, nameTier } from '../../lib/province/atlas'
import { EMPTY, encodeSeen, headline, MARK_NAME, nextMark, packStore, SEEN_SIZES, SEEN_STORE, seenFileName, seenImagePath, seenPagePath, seenText, statsOf, unpackStore, unseen, type Mark, type Seen, type SeenSize } from '../../lib/seen/model'
import { step } from '../../lib/share/steps'
import { ShareCard } from '../share/ShareCard'
import { useSettled } from '../share/useCardFile'
import './seen.css'

const BY_NAME = [...provinces].sort((a, b) => a.name.localeCompare(b.name, 'fa'))
const SLUG_OF = new Map(provinces.map((p) => [p.name, p.slug]))

export function SeenPage() {
  const [seen, setSeen] = useState<Seen>(EMPTY)
  const [typed, setTyped] = useState('')
  const [ready, setReady] = useState(false)
  const touched = useRef(false)

  // the map this browser kept from last time
  useEffect(() => {
    let kept: ReturnType<typeof unpackStore> = null
    try { kept = unpackStore(localStorage.getItem(SEEN_STORE)) } catch { /* storage is off */ }
    if (kept) { setSeen(kept.seen); setTyped(kept.name ?? '') }
    setReady(true)
    step('iran-seen', 'open', { returning: !!kept && Object.keys(kept.seen.provinces).length > 0 })
  }, [])

  const name = cleanName(useSettled(typed, 600))
  const stats = useMemo(() => statsOf(seen), [seen])
  const settled = useSettled(seen, 700)
  const code = useMemo(() => encodeSeen(settled), [settled])
  const settledStats = useMemo(() => statsOf(settled), [settled])

  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(SEEN_STORE, packStore(seen, name)) } catch { /* storage is off */ }
  }, [seen, name, ready])

  // one «result» step a few seconds after the reader stops marking, not one per tap
  const resultOf = useSettled(seen, 4000)
  useEffect(() => {
    if (!touched.current) return
    const s = statsOf(resultOf)
    step('iran-seen', 'result', { percent: s.percent, provinces: s.count, lived: s.lived, heritage: s.heritage, area: s.areaPercent })
    if (s.percent === 100) step('iran-seen', 'all-iran', { lived: s.lived })
  }, [resultOf])

  const first = (what: string, props: Record<string, string | number | boolean>) => {
    if (!touched.current) step('iran-seen', 'first-mark', { what, ...props })
    touched.current = true
  }
  const cycle = (slug: string, via: 'map' | 'list') => {
    first('province', { province: slug, via })
    setSeen((s) => {
      const next = nextMark((s.provinces[slug] ?? 0) as Mark)
      const marks = { ...s.provinces }
      if (next) marks[slug] = next; else delete marks[slug]
      return { ...s, provinces: marks }
    })
  }
  const toggleHeritage = (slug: string) => {
    first('heritage', { site: slug })
    setSeen((s) => ({ ...s, heritage: s.heritage.includes(slug) ? s.heritage.filter((h) => h !== slug) : [...s.heritage, slug] }))
  }
  const reset = () => { step('iran-seen', 'reset', { provinces: stats.count, heritage: stats.heritage }); setSeen(EMPTY) }

  const mark = (slug: string) => (seen.provinces[slug] ?? 0) as Mark
  const next = unseen(seen).slice(0, 4)
  // World Heritage inside the provinces already marked, not yet ticked
  const near = HERITAGE.filter((h) => !seen.heritage.includes(h.slug) && h.provinces.some((n) => seen.provinces[SLUG_OF.get(n) ?? ''])).slice(0, 5)
  const facts = { percent: settledStats.percent, provinces: settledStats.count, lived: settledStats.lived, heritage: settledStats.heritage, named: !!name }

  return (
    <div className="sn-root">
      <header className="sn-hero">
        <p className="sn-kicker">نقشهٔ من</p>
        <h1>چند درصد ایران را دیده‌ای؟</h1>
        <p>روی هر استانی که رفته‌ای بزن. اگر آن‌جا زندگی کرده‌ای، یک بار دیگر بزن. بعد نقشهٔ خودت را برای دوستانت بفرست و بپرس آن‌ها چند درصد را دیده‌اند.</p>
      </header>

      <div className="sn-grid">
        <section className="sn-stage" aria-label="نقشهٔ ایران">
          <div className="sn-score" role="status" aria-live="polite">
            <strong className="sn-pct">{fa(stats.percent)}٪</strong>
            <span className="sn-title">{stats.title}</span>
            <span className="sn-facts">{fa(stats.count)} از {fa(stats.total)} استان · {fa(stats.areaPercent)}٪ خاک ایران · {fa(stats.heritage)} از {fa(stats.heritageTotal)} میراث جهانی</span>
            <span className="sn-bar" aria-hidden="true"><i style={{ inlineSize: `${stats.percent}%` }} /></span>
            {stats.count > 0 && <a className="sn-jump" href="#sn-send" onClick={() => step('iran-seen', 'jump-to-card', { percent: stats.percent })}>کارت نقشه‌ام را ببینم ↓</a>}
          </div>
          <svg className="sn-map" viewBox={`0 0 ${PROVINCE_MAP.width} ${PROVINCE_MAP.height}`} role="group" aria-label="نقشهٔ استان‌های ایران؛ روی هر استان بزن">
            {provinces.map((p) => {
              const m = mark(p.slug)
              return (
                <path key={p.slug} d={PROVINCE_SHAPES[p.slug].d} data-mark={m} data-province={p.slug} role="button" tabIndex={0} aria-label={`${p.name}: ${MARK_NAME[m]}`}
                  onClick={() => cycle(p.slug, 'map')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycle(p.slug, 'map') } }} />
              )
            })}
            <g className="sn-names" aria-hidden="true">
              {provinces.map((p) => {
                const shape = PROVINCE_SHAPES[p.slug]
                const [x, y] = shape.at
                const lines = nameLines(p.name)
                return (
                  <text key={p.slug} x={x} y={y} textAnchor="middle" className={`is-${nameTier(p.name, shape.box)}`} data-mark={mark(p.slug)}>
                    {lines.map((l, i) => <tspan key={l} x={x} dy={i === 0 ? `${lines.length === 1 ? 0.35 : -0.25}em` : '1.25em'}>{l}</tspan>)}
                  </text>
                )
              })}
            </g>
          </svg>
          <ul className="sn-legend" aria-label="راهنمای رنگ‌ها">
            <li><i data-mark="0" />ندیده‌ام</li>
            <li><i data-mark="1" />رفته‌ام (یک بار بزن)</li>
            <li><i data-mark="2" />زندگی کرده‌ام (دو بار بزن)</li>
          </ul>
          <p className="sn-credit">مرز استان‌ها: geoBoundaries بر پایهٔ دادهٔ <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> (پروانهٔ ODbL).</p>
        </section>

        <div className="sn-side">
          <section className="sn-box" aria-labelledby="sn-list-h">
            <div className="sn-row">
              <h2 id="sn-list-h">استان‌ها</h2>
              {stats.count + stats.heritage > 0 && <button type="button" className="sn-link" onClick={reset}>پاک کردن همه</button>}
            </div>
            <p className="sn-hint">استان‌های کوچک را از همین فهرست راحت‌تر می‌شود زد.</p>
            <ul className="sn-chips">
              {BY_NAME.map((p) => {
                const m = mark(p.slug)
                return (
                  <li key={p.slug}>
                    <button type="button" className="sn-chip" data-mark={m} data-chip={p.slug} aria-label={`${p.name}: ${MARK_NAME[m]}`} onClick={() => cycle(p.slug, 'list')}>
                      {p.name}{m === 2 && <span aria-hidden="true"> ⌂</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="sn-box" aria-labelledby="sn-her-h">
            <h2 id="sn-her-h">میراث جهانی ایران <span className="sn-count">{fa(stats.heritage)} از {fa(stats.heritageTotal)}</span></h2>
            <p className="sn-hint">کدام‌یک از ثبت‌شده‌های یونسکو را از نزدیک دیده‌ای؟</p>
            {ERA_ORDER.map((era) => {
              const list = HERITAGE.filter((h) => h.era === era.id).sort((a, b) => a.from - b.from)
              if (!list.length) return null
              return (
                <div key={era.id} className="sn-era">
                  <h3>{era.title}</h3>
                  <ul className="sn-sites">
                    {list.map((h) => (
                      <li key={h.slug}>
                        <label className="sn-site">
                          <input type="checkbox" checked={seen.heritage.includes(h.slug)} onChange={() => toggleHeritage(h.slug)} />
                          <span>{h.name}</span>
                        </label>
                        <a href={`/heritage/${h.slug}`} aria-label={`دربارهٔ ${h.name} بخوان`} onClick={() => step('iran-seen', 'read-heritage', { site: h.slug })}>بخوان</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </section>
        </div>
      </div>

      {stats.count > 0 && (
        <section id="sn-send" className="sn-box sn-send" aria-labelledby="sn-send-h">
          <h2 id="sn-send-h">{headline(stats, null)}</h2>
          <p className="sn-hint">این کارت نقشهٔ توست. اگر بخواهی نامت هم روی آن می‌آید.</p>
          <label className="sn-name">
            <span>نام تو <small>(اختیاری)</small></span>
            <input type="text" value={typed} maxLength={NAME_MAX} autoComplete="given-name" placeholder="مثلاً سارا" onChange={(e) => setTyped(e.target.value)}
              onBlur={() => { if (cleanName(typed)) step('iran-seen', 'name', { named: true }) }} />
          </label>
          <ShareCard<SeenSize>
            feature="iran-seen" sizes={SEEN_SIZES} initial="story"
            image={(size) => seenImagePath(code, size, name)} fileName={seenFileName}
            page={seenPagePath(code, name)} text={seenText(settledStats, name)} title="ایرانی که دیده‌ام" facts={facts}
            note="پیوند کارت، همین نقشه را به دوستت نشان می‌دهد. چیزی از تو روی سایت ذخیره نمی‌شود."
          />
        </section>
      )}

      {stats.count > 0 && (next.length > 0 || near.length > 0) && (
        <section className="sn-box" aria-labelledby="sn-next-h">
          <h2 id="sn-next-h">سفر بعدی کجا؟</h2>
          {near.length > 0 && (
            <>
              <p className="sn-hint">در استان‌هایی که رفته‌ای، این میراث‌های جهانی هم هست:</p>
              <ul className="sn-next">
                {near.map((h) => <li key={h.slug}><a href={`/heritage/${h.slug}`} onClick={() => step('iran-seen', 'open-suggestion', { kind: 'heritage', id: h.slug })}>{h.name}</a></li>)}
              </ul>
            </>
          )}
          {next.length > 0 && (
            <>
              <p className="sn-hint">بزرگ‌ترین استان‌هایی که هنوز ندیده‌ای:</p>
              <ul className="sn-next">
                {next.map((p) => <li key={p.slug}><a href={provincePath(p.slug)} onClick={() => step('iran-seen', 'open-suggestion', { kind: 'province', id: p.slug })}>{p.name}</a></li>)}
              </ul>
            </>
          )}
        </section>
      )}

      <section className="sn-about">
        <h2>این عدد چطور حساب می‌شود؟</h2>
        <p>عدد بزرگ، سهم استان‌هایی است که رفته‌ای از ۳۱ استان ایران. «خاک ایران» سهم مساحت همان استان‌ها از مساحت کشور است؛ برای همین کرمان و سیستان و بلوچستان بیشتر از البرز و قم به آن اضافه می‌کنند. میراث جهانی، فهرست ثبت‌شده‌های ایران در یونسکو است که در <a href="/heritage">صفحهٔ میراث جهانی</a> آمده. رفتن به یک استان یعنی دیدن بخشی از آن، نه همه‌اش؛ این بازی فقط بهانه‌ای است برای شناختن ایران.</p>
      </section>
    </div>
  )
}
