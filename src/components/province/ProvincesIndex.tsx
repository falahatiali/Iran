import { CENSUS_YEAR, provincePath } from '../../data/provinces'
import { fa } from '../../lib/format'
import type { ProvinceSummary } from '../../server/provincesApi'
import './province.css'

/** /provinces: «ایران من», all 31 provinces. */
export function ProvincesIndex({ list }: { list: ProvinceSummary[] }) {
  return (
    <div className="prov">
      <header className="prov-hero">
        <p className="prov-kicker">سی‌ویک استان</p>
        <h1 className="prov-title">ایران من</h1>
        <p className="prov-lede">هر استان یک صفحه: مرکز، جمعیت در سرشماری {CENSUS_YEAR.fa} و هر آنچه پرونده‌های سایت دربارهٔ شهرها و رویدادهایش گفته‌اند. صفحه‌هایی که هنوز کوتاه‌اند، کار مشارکتی‌اند.</p>
      </header>
      <ul className="prov-grid">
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
