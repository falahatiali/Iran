import type { City } from '../../data/cities/types'
import { CITIES_PATH } from '../../data/cities'
import { getProvince, provincePath } from '../../data/provinces'
import { citySources, digLayers, silentLayers, underfootLine, yearsUnderfoot } from '../../lib/city/dig'
import { QUESTION_ICON, skyline } from '../../lib/city/icons'
import { fa } from '../../lib/format'
import { DepthGauge } from './DepthGauge'
import { FindCard } from './FindCard'
import { PosterShare } from './PosterShare'
import { useEmerge } from './useEmerge'
import { useLogCityView } from './useLogCityView'
import './city.css'

const REPO = 'https://github.com/falahatiali/Iran'
const SKY_W = 800
const SKY_H = 300

/** /city/$slug: «زادگاه من», a city read as a dig, from today's street down through its layers to what is still unknown. */
export function CityPage({ city, nowYear }: { city: City; nowYear: number }) {
  const layers = digLayers(city)
  const silent = silentLayers(city)
  const province = getProvince(city.province)
  const sources = citySources(city)
  const stops = [...layers.map((l) => ({ id: l.period.id, name: l.period.name, span: l.period.span })), { id: 'open', name: 'پرسش‌های باز', span: 'آنچه هنوز نمی‌دانیم' }]
  useEmerge('.dig-find-wrap, .dig-q')
  useLogCityView(city.slug)

  return (
    <article className="dig" data-city={city.slug}>
      <nav className="dig-crumb" aria-label="مسیر">
        <a href={CITIES_PATH}>زادگاه من</a><span aria-hidden="true">›</span>
        {province && <><a href={provincePath(province.slug)}>استان {province.name}</a><span aria-hidden="true">›</span></>}
        <span>{city.name}</span>
      </nav>

      <header className="dig-hero">
        <svg className="dig-sky" viewBox={`0 0 ${SKY_W} ${SKY_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: skyline(SKY_W, SKY_H) }} />
        <div className="dig-hero-text">
          <p className="dig-kicker">زادگاه من · کاوش لایه‌به‌لایه</p>
          <h1 className="dig-title">{city.name}</h1>
          <p className="dig-underfoot">{underfootLine(yearsUnderfoot(city, nowYear))}</p>
        </div>
      </header>
      <div className="dig-ground" aria-hidden="true" />

      <div className="dig-intro">
        <p className="dig-lede">{city.lede}</p>
        <dl className="dig-facts">
          {city.facts.map((f) => (
            <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd><small><a href={f.source.url} rel="noopener noreferrer" target="_blank">منبع</a></small></div>
          ))}
        </dl>
        <p className="dig-how">صفحه را پایین بکش: هر لایهٔ خاک یک دوره است، از امروز تا کهن‌ترین لایه. روی هر یافته بزن تا ببینی منبع‌ها چه می‌گویند.</p>
      </div>

      <div className="dig-body">
        <DepthGauge stops={stops} />
        <div className="dig-layers">
          {layers.map(({ period, finds }) => (
            <section key={period.id} id={`layer-${period.id}`} data-layer={period.id} className={`dig-layer${finds.length ? '' : ' is-silent'}`}
              style={{ ['--soil' as string]: period.soil.base, ['--soil-edge' as string]: period.soil.edge, ['--ink' as string]: period.soil.ink }}
              aria-labelledby={`layer-h-${period.id}`}>
              <header className="dig-layer-head">
                <h2 id={`layer-h-${period.id}`}>{period.name}</h2>
                <span>{period.span}</span>
                {period.dynasty && finds.length > 0 && <a href={`/dynasty/${period.dynasty}`}>این دوره در سایت</a>}
              </header>
              {finds.length > 0
                ? <ul className="dig-finds">{finds.map((f) => <FindCard key={f.id} find={f} />)}</ul>
                : <p className="dig-silent-note">لایهٔ خاموش: در منابعی که بررسی کردیم، یافتهٔ منبع‌داری از این دوره در {city.name} ثبت نشده است.</p>}
              {(city.moreSites?.[period.id] ?? 0) > 0 && (
                <p className="dig-more-sites">و {fa(city.moreSites![period.id]!)} اثر ثبت ملی دیگر از این دوره در ویکی‌داده: <a href="https://www.wikidata.org/wiki/Q5958900" rel="noopener noreferrer" target="_blank">فهرست آثار ملی ایران در ویکی‌داده</a></p>
              )}
            </section>
          ))}

          <section id="layer-open" data-layer="open" className="dig-bedrock" aria-labelledby="dig-open-h">
            <header className="dig-layer-head"><h2 id="dig-open-h">پرسش‌های باز</h2><span>آنچه هنوز نمی‌دانیم یا هنوز زیر خاک است</span></header>
            <ul className="dig-qs">
              {city.openQuestions.map((q) => (
                <li key={q.id} className="dig-q" id={`q-${q.id}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={QUESTION_ICON} /></svg>
                  <div>
                    <h3>{q.title}</h3>
                    <p>{q.body}</p>
                    <p className="dig-q-src">منبع: {q.sources.map((s, i) => <span key={s.url}>{i > 0 && '؛ '}<a href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a></span>)}</p>
                  </div>
                </li>
              ))}
              {silent.length > 0 && (
                <li className="dig-q is-silent">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={QUESTION_ICON} /></svg>
                  <div>
                    <h3>لایه‌های خاموش</h3>
                    <p>برای {silent.map((p) => p.name).join('، ')} در منابعی که بررسی کردیم یافتهٔ تاریخ‌دار و منبع‌داری پیدا نکردیم. این به معنای خالی‌بودن خاک نیست؛ فقط هنوز گزارشی به دست ما نرسیده است.</p>
                  </div>
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>

      <PosterShare city={city} />

      <section className="dig-sec dig-src" aria-labelledby="dig-src-h">
        <h2 id="dig-src-h" className="dig-h">منابع این کاوش ({fa(sources.length)})</h2>
        <ol>{sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a></li>)}</ol>
        <p className="dig-p">هر یافته از همین منابع خوانده شده و چیزی از خود افزوده نشده است. اگر منبعی دربارهٔ {city.name} می‌شناسی که اینجا نیست، <a href={`${REPO}/issues`} rel="noopener noreferrer" target="_blank">در گیت‌هاب بگو</a>.</p>
      </section>

      <nav className="dig-sec dig-next" aria-label="بیشتر">
        {province && <a className="dig-btn" href={provincePath(province.slug)}>استان {province.name} در تاریخ ایران</a>}
        <a className="dig-btn" href={CITIES_PATH}>شهرهای دیگر</a>
      </nav>
    </article>
  )
}
