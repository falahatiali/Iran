/* The page behind a code of «چهار گوشهٔ من»: the map with its four threads and knot, the lines the data supports,
 * one card per town with what the site already holds about it, and the buttons to send the picture on. The
 * towns arrive resolved (server/corners/resolve.ts); this only lays them out. */
import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { cityPath } from '../../data/cities'
import { getProvince } from '../../data/provinces'
import {
  CORNERS_SIZES, cornersFileName, cornersImagePath, cornersPagePath, cornersText, factsOf, HEADING, kicker, NOT_PROOF, rolesText, summarize, summaryLines, type Corner, type CornersSize,
} from '../../lib/corners/model'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import { ShareCard } from '../share/ShareCard'
import { CornersMap } from './CornersMap'
import './corners.css'

export function CornersResult({ code, corners }: { code: string; corners: readonly Corner[] }) {
  const sum = summarize(corners.map((c) => c.town))
  const lines = summaryLines(sum)
  const text = cornersText(corners, sum)
  useEffect(() => { step('corners', 'result-open', { places: sum.places, provinces: sum.provinces }) }, [sum.places, sum.provinces])

  return (
    <div className="cn-root cn-result">
      <header className="cn-hero">
        <p className="cn-kicker">{kicker(sum)}</p>
        <h1>{HEADING}</h1>
      </header>

      <section className="cn-carpet" aria-label="نقشهٔ چهار گوشه">
        <CornersMap corners={corners} />
        {lines.length > 0 && (
          <ul className="cn-lines">
            {lines.map((l) => <li key={l}>{l}</li>)}
          </ul>
        )}
        <p className="cn-credit">مرز استان‌ها: geoBoundaries بر پایهٔ دادهٔ <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> (پروانهٔ ODbL).</p>
      </section>

      <ol className="cn-cards">
        {corners.map((c, i) => {
          const province = c.town.province ? getProvince(c.town.province)?.name : undefined
          const facts = factsOf(c.town)
          return (
            <li key={c.town.slug} className="cn-card">
              <p className="cn-card-role"><b aria-hidden="true">{c.roles.map((r) => fa(r + 1)).join('·')}</b>{rolesText(c.roles)}</p>
              <h2>{c.town.name}</h2>
              {province && <p className="cn-card-province">استان {province}</p>}
              {facts.length > 0 && (
                <dl>
                  {facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
                </dl>
              )}
              <a href={cityPath(c.town.slug)} onClick={() => step('corners', 'open-city', { slot: c.roles[0], order: i })}>صفحهٔ {c.town.name} را بخوان</a>
            </li>
          )
        })}
      </ol>
      <p className="cn-fine">{NOT_PROOF} جمعیت و آثار ثبت‌شده از ویکی‌داده است و کهن‌ترین لایه و گاه‌شمار از صفحه‌های همین سایت؛ هر شهر منبع‌هایش را در صفحهٔ خودش دارد. شهری که داده‌اش کم است، کمتر نشان داده می‌شود.</p>

      <section className="cn-box cn-send" aria-labelledby="cn-send-h">
        <h2 id="cn-send-h">کارت را بفرست</h2>
        <ShareCard<CornersSize>
          feature="corners" sizes={CORNERS_SIZES} initial="story"
          image={(size) => cornersImagePath(code, size)} fileName={cornersFileName}
          page={cornersPagePath(code)} text={text} title="چهار گوشهٔ من" facts={{ places: sum.places, provinces: sum.provinces }}
          note="پیوند کارت همین نقشه را به دوستت نشان می‌دهد. چیزی از تو روی سایت ذخیره نمی‌شود."
        />
        <div className="cn-actions">
          <Link to="/corners" className="cn-cta" onClick={() => step('corners', 'make-own', {})}>چهار گوشهٔ خودت را بساز</Link>
          <Link to="/corners" search={{ c: code }} className="cn-link" onClick={() => step('corners', 'edit', {})}>شهرهای این نقشه را عوض کن</Link>
        </div>
      </section>
    </div>
  )
}
