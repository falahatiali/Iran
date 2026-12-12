import { cities, cityPath } from '../../data/cities'
const REPO = 'https://github.com/falahatiali/Iran'
import { getProvince } from '../../data/provinces'
import { fa } from '../../lib/format'
import { CitySearch } from './CitySearch'
import './city.css'

/** /city: every city that has been dug so far. One data file per city; more come province by province. */
/** cities in the Wikidata dataset (src/data/cities/generated/index.json); a constant so the index itself stays out of the bundle */
const GENERATED_CITY_COUNT = 1287

export function CitiesIndex() {
  return (
    <article className="dig dig-index">
      <header className="dig-index-head">
        <p className="dig-kicker">زادگاه من</p>
        <h1 className="dig-title">شهرت را لایه‌به‌لایه بکاو</h1>
        <p className="dig-lede">هر شهر یک کاوش است: از خیابان امروز تا کهن‌ترین لایهٔ خاک، هر یافته با منبعش. نام هر یک از {fa(GENERATED_CITY_COUNT)} شهر ایران را در جست‌وجو بنویس تا کاوشش را ببینی. برازجان کاوش دست‌نویس و کامل‌تر است.</p>
      </header>
      <CitySearch />
      <p className="dig-p dig-index-map">یا روی <a href="/provinces" data-city-map-link>نقشهٔ ایران</a> یک استان را بزن و شهرهایش را یکی‌یکی ببین.</p>
      <h2 className="dig-h dig-index-curated">کاوش دست‌نویس</h2>
      <ul className="dig-cities">
        {cities.map((c) => {
          const p = getProvince(c.province)
          return (
            <li key={c.slug}>
              <a href={cityPath(c.slug)}>
                <b>{c.name}</b>
                {p && <small>استان {p.name}</small>}
                <span>{c.lede}</span>
                <em>{fa(c.finds.length)} یافته · {fa(c.openQuestions.length)} پرسش باز</em>
              </a>
            </li>
          )
        })}
      </ul>
      <p className="dig-p dig-index-more">فهرست شهرها از ویکی‌داده است («شهرهای ایران»). کاوش هر شهر فقط از رکوردهای منبع‌دار ساخته می‌شود؛ اگر منبعی دربارهٔ شهرت می‌شناسی، <a href={`${REPO}/issues`} rel="noopener noreferrer" target="_blank">در گیت‌هاب بگو</a>.</p>
    </article>
  )
}
