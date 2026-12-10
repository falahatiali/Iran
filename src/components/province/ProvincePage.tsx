import { CENSUS_YEAR, PROVINCES_PATH, PROVINCES_TABLE_REV, provincePath, wikiUrl } from '../../data/provinces'
import { fa, year } from '../../lib/format'
import type { ProvinceView } from '../../server/provincesApi'
import './province.css'
import { FollowButton } from '../following/FollowButton'

const REPO = 'https://github.com/falahatiali/Iran'
const num = (n: number) => n.toLocaleString('fa-IR')
const EVENTS_SHOWN = 10

/** /province/$slug: «ایران من», a sourced skeleton of one province and what the site already says about it. */
export function ProvincePage({ view, others }: { view: ProvinceView; others: { slug: string; name: string }[] }) {
  const { province: p, links, thin } = view
  const shown = links.events.slice(0, EVENTS_SHOWN)
  const rest = links.events.slice(EVENTS_SHOWN)
  return (
    <article className="prov" data-province={p.slug}>
      <nav className="prov-crumb" aria-label="مسیر"><a href={PROVINCES_PATH}>ایران من</a><span aria-hidden="true">›</span><span>استان {p.name}</span></nav>
      <header className="prov-hero">
        <p className="prov-kicker">ایران من · استان</p>
        <h1 className="prov-title">{p.name}</h1>
        <p className="prov-lede">مرکز استان: <b>{p.capital}</b></p>
        <div className="prov-follow"><FollowButton kind="province" slug={p.slug} name={p.name} /></div>
        <dl className="prov-facts">
          <div><dt>جمعیت</dt><dd>{num(p.population)}</dd><small>سرشماری {CENSUS_YEAR.fa}</small></div>
          <div><dt>مساحت</dt><dd>{num(p.area)}</dd><small>کیلومتر مربع</small></div>
          <div><dt>شهرستان</dt><dd>{num(p.counties)}</dd><small>به نقل از ویکی‌پدیا</small></div>
        </dl>
      </header>

      {p.notes.length > 0 && (
        <section className="prov-sec" aria-labelledby="prov-notes">
          <h2 id="prov-notes" className="prov-h">نام‌ها و مرزها</h2>
          <ul className="prov-notes">{p.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </section>
      )}

      {links.dynasties.length > 0 && (
        <section className="prov-sec" aria-labelledby="prov-dyn">
          <h2 id="prov-dyn" className="prov-h">پایتخت‌های این سرزمین</h2>
          <p className="prov-p">دودمان‌هایی که به گفتهٔ پرونده‌های سایت از شهری در این استان فرمان راندند.</p>
          <ul className="prov-dyns">
            {links.dynasties.map((d) => (
              <li key={d.slug} style={{ ['--acc' as string]: d.accent }}>
                <a href={`/dynasty/${d.slug}`}><b>{d.name}</b><span>{d.range}</span><small>پایتخت: {d.capital}</small></a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {links.events.length > 0 && (
        <section className="prov-sec" aria-labelledby="prov-ev">
          <h2 id="prov-ev" className="prov-h">در گاه‌شمار سایت</h2>
          <ol className="prov-events">
            {shown.map((e) => <EventRow key={`${e.dynasty}-${e.year}-${e.title}`} e={e} />)}
          </ol>
          {rest.length > 0 && (
            <details className="prov-more"><summary>{fa(rest.length)} رویداد دیگر</summary><ol className="prov-events">{rest.map((e) => <EventRow key={`${e.dynasty}-${e.year}-${e.title}`} e={e} />)}</ol></details>
          )}
        </section>
      )}

      {links.places.length > 0 && (
        <section className="prov-sec" aria-labelledby="prov-pl">
          <h2 id="prov-pl" className="prov-h">مکان‌ها</h2>
          <ul className="prov-places">{links.places.map((x) => <li key={x.slug}><a href={`/place/${x.slug}`}><b>{x.name}</b><span>{x.lede}</span></a></li>)}</ul>
        </section>
      )}

      {links.cities.length > 0 && (
        <section className="prov-sec" aria-labelledby="prov-cities">
          <h2 id="prov-cities" className="prov-h">زادگاه من: کاوش شهرها</h2>
          <p className="prov-p">شهرهایی از این استان که لایه‌به‌لایه کاویده شده‌اند، از امروز تا کهن‌ترین لایه، هر یافته با منبعش.</p>
          <ul className="prov-places">{links.cities.map((c) => <li key={c.href}><a href={c.href}><b>{c.name}</b><span>{c.lede} ({fa(c.finds)} یافته)</span></a></li>)}</ul>
        </section>
      )}

      {links.dey && (
        <section className="prov-sec prov-dey" aria-labelledby="prov-dey">
          <h2 id="prov-dey" className="prov-h">به یاد جاویدنامان</h2>
          <p className="prov-p">نام {num(links.dey.count)} تن از جان‌باختگان خیزش دی ۱۴۰۴ در استان {p.name}، به روایت گزارش سازمان حقوق بشر ایران، در یادنامه آمده است.</p>
          <a className="prov-btn" href={links.dey.href}>یادنامهٔ دی ۱۴۰۴ · استان {p.name}</a>
        </section>
      )}

      {thin && (
        <section className="prov-sec prov-help" aria-labelledby="prov-help">
          <h2 id="prov-help" className="prov-h">این صفحه هنوز کوتاه است</h2>
          <p className="prov-p">سایت هنوز پرونده‌ای دربارهٔ تاریخ این استان ندارد. اگر منبعی معتبر دربارهٔ شهرها، بناها یا رویدادهای آن می‌شناسید، در گیت‌هاب کمک کنید؛ این صفحه در فهرست کارهای مشارکتی (docs/ROADMAP.md) آمده است.</p>
          <a className="prov-btn" href={`${REPO}/blob/main/docs/ROADMAP.md`} target="_blank" rel="noopener noreferrer">فهرست کارهای مشارکتی</a>
        </section>
      )}

      <section className="prov-sec prov-src" aria-labelledby="prov-src">
        <h2 id="prov-src" className="prov-h">منابع</h2>
        <ol>
          <li>مرکز آمار ایران، سرشماری عمومی نفوس و مسکن {CENSUS_YEAR.fa} ({fa(CENSUS_YEAR.en)})؛ جمعیت استان، به نقل از <a href={wikiUrl(p)} target="_blank" rel="noopener noreferrer">ویکی‌پدیا، «{p.wiki}»</a>.</li>
          <li>مساحت، شمار شهرستان‌ها و دگرگونی‌های نام و مرز: <a href={wikiUrl(p)} target="_blank" rel="noopener noreferrer">ویکی‌پدیا، «{p.wiki}»</a> و <a href={`https://en.wikipedia.org/w/index.php?title=Provinces_of_Iran&oldid=${PROVINCES_TABLE_REV}`} target="_blank" rel="noopener noreferrer">«Provinces of Iran»</a> (نسخهٔ خوانده‌شده در آذر ۱۴۰۵).</li>
          <li>پیوندهای «پایتخت‌ها»، «گاه‌شمار»، «مکان‌ها» و «زادگاه من» از پرونده‌های خود سایت ساخته شده‌اند و منبع هر کدام در صفحهٔ خودش آمده است.</li>
        </ol>
      </section>

      <nav className="prov-sec" aria-labelledby="prov-all">
        <h2 id="prov-all" className="prov-h">استان‌های دیگر</h2>
        <ul className="prov-chips">{others.map((o) => <li key={o.slug}><a href={provincePath(o.slug)}>{o.name}</a></li>)}</ul>
      </nav>
    </article>
  )
}

function EventRow({ e }: { e: ProvinceView['links']['events'][number] }) {
  return (
    <li>
      <span className="prov-year">{year(e.year)}</span>
      <span><b>{e.title}</b>{e.description && <small>{e.description}</small>}<a href={`/dynasty/${e.dynasty}`}>{e.dynastyName}</a></span>
    </li>
  )
}
