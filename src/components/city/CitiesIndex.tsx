import { cities, cityPath } from '../../data/cities'
import { getProvince, PROVINCES_PATH } from '../../data/provinces'
import { fa } from '../../lib/format'
import './city.css'

/** /city: every city that has been dug so far. One data file per city; more come province by province. */
export function CitiesIndex() {
  return (
    <article className="dig dig-index">
      <header className="dig-index-head">
        <p className="dig-kicker">زادگاه من</p>
        <h1 className="dig-title">شهرت را لایه‌به‌لایه بکاو</h1>
        <p className="dig-lede">هر شهر یک کاوش است: از خیابان امروز تا کهن‌ترین لایهٔ خاک، هر یافته با منبعش. تا امروز {fa(cities.length)} شهر کاویده شده است؛ بقیه یکی‌یکی می‌آیند.</p>
      </header>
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
      <p className="dig-p dig-index-more">شهر تو هنوز نیست؟ از <a href={PROVINCES_PATH}>صفحهٔ استانت</a> ببین سایت تا امروز چه دارد.</p>
    </article>
  )
}
