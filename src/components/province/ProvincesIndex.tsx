import { CENSUS_YEAR, provincePath } from '../../data/provinces'
import { fa } from '../../lib/format'
import type { ProvinceSummary } from '../../server/provincesApi'
import { ProvinceAtlas } from './ProvinceAtlas'
import './province.css'

/** /provinces: «ایران من», all 31 provinces. */
export function ProvincesIndex({ list }: { list: ProvinceSummary[] }) {
  return (
    <div className="prov">
      <header className="prov-hero">
        <p className="prov-kicker">سی‌ویک استان</p>
        <h1 className="prov-title">ایران من</h1>
        <p className="prov-lede">روی نقشه یک استان را بزن و شهرهایش را ببین. هر استان صفحهٔ خودش را دارد: مرکز، جمعیت در سرشماری {CENSUS_YEAR.fa} و هرچه پرونده‌های سایت دربارهٔ آن گفته‌اند.</p>
      </header>
      <ProvinceAtlas list={list} />
      <p className="prov-seen"><a href="/seen">چند درصد ایران را دیده‌ای؟ استان‌هایی را که رفته‌ای علامت بزن و نقشهٔ خودت را بساز ←</a></p>
      <h2 className="prov-h prov-list-h" id="prov-list">فهرست همهٔ استان‌ها</h2>
      <ul className="prov-grid" aria-labelledby="prov-list">
        {list.map((p) => (
          <li key={p.slug}>
            <a href={provincePath(p.slug)} data-province-card={p.slug}>
              <b>{p.name}</b>
              <span>مرکز: {p.capital}</span>
              <small>{p.population.toLocaleString('fa-IR')} نفر</small>
              <i>{p.thin ? <em className="is-thin">هنوز کوتاه</em> : <em>{fa(p.links)} پیوند در سایت</em>}{p.dey > 0 && <em className="is-dey">یاد {fa(p.dey)} جاویدنام</em>}</i>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
