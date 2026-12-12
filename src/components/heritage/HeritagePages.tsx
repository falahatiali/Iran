import { Link } from '@tanstack/react-router'
import { ERA_ORDER, HERITAGE, heritageOrdered, unescoUrl, type HeritageSite } from '../../data/heritage'
import { fa } from '../../lib/format'
import './heritage.css'

const where = (h: HeritageSite) => (h.provinces.length ? h.provinces.join('، ') : 'چند استان')
const first = (h: HeritageSite) => h.text[0]

export function HeritageIndex() {
  const cultural = HERITAGE.filter((h) => h.kind === 'cultural').length
  return (
    <div className="hg mx-auto max-w-5xl px-4 py-12">
      <header>
        <p className="hg-kicker">گنج‌نامهٔ میراث</p>
        <h1 className="hg-h1">سی گنج ایران، در فهرست جهانی</h1>
        <p className="hg-lede">یونسکو {fa(HERITAGE.length)} اثر ایران را ثبت کرده است: {fa(cultural)} اثر فرهنگی و {fa(HERITAGE.length - cultural)} اثر طبیعی. اینجا هر کدام را ساده و با منبع می‌خوانی، با پیوند به دودمان‌ها و فرمانروایانی که به آن‌ها گره دارند.</p>
      </header>
      {ERA_ORDER.map((e) => {
        const list = HERITAGE.filter((h) => h.era === e.id).sort((a, b) => a.from - b.from)
        return (
          <section key={e.id} className="hg-era" aria-labelledby={`hg-${e.id}`}>
            <h2 id={`hg-${e.id}`}>{e.title}</h2>
            <p className="hg-blurb">{e.blurb}</p>
            <ul className="hg-cards">
              {list.map((h) => (
                <li key={h.slug}>
                  <Link to="/heritage/$slug" params={{ slug: h.slug }}>
                    <b>{h.name}</b>
                    <span className="hg-meta">{where(h)} · ثبت {fa(h.inscribed)}</span>
                    <span className="hg-sum">{first(h)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      <p className="hg-foot">منبع: فهرست میراث جهانی یونسکو (<a href="https://whc.unesco.org/en/statesparties/ir" rel="noopener noreferrer">whc.unesco.org</a>)، بررسی‌شده در آذر ۱۴۰۵. تصویر را وقتی بگذاریم که پروانهٔ آزادش را دیده باشیم.</p>
    </div>
  )
}

export function HeritagePage({ site: h }: { site: HeritageSite }) {
  const list = heritageOrdered()
  const i = list.findIndex((x) => x.slug === h.slug)
  const prev = list[i - 1]; const next = list[i + 1]
  return (
    <article className="hg hg-one mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="hg-kicker"><Link to="/heritage">گنج‌نامهٔ میراث</Link></p>
        <h1 className="hg-h1">{h.name}</h1>
        <p className="hg-lede">{h.period}</p>
      </header>
      <dl className="hg-facts">
        <div><dt>کجا</dt><dd>{where(h)}</dd></div>
        <div><dt>ثبت جهانی</dt><dd>{fa(h.inscribed)}، {h.kind === 'natural' ? 'اثر طبیعی' : 'اثر فرهنگی'}</dd></div>
        <div><dt>نام در فهرست یونسکو</dt><dd dir="ltr" lang="en">{h.unesco}</dd></div>
      </dl>
      <div className="hg-text read">{h.text.map((t) => <p key={t}>{t}</p>)}</div>
      {h.ours && (
        <aside className="hg-ours" aria-label="نگاه ما">
          <h2>نگاه ما</h2>
          <p>{h.ours}</p>
        </aside>
      )}
      {h.see.length > 0 && (
        <section className="hg-see">
          <h2>در همین سایت</h2>
          <ul>{h.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul>
        </section>
      )}
      <p className="hg-src">منبع: <a href={unescoUrl(h)} rel="noopener noreferrer">فهرست میراث جهانی یونسکو، شمارهٔ {fa(h.id)}</a>. نوشتهٔ بالا برگردان ساده‌شدهٔ همان صفحه است و هر جا از «نگاه ما» سخن رفته، برداشت خود سایت است و از متن یونسکو جداست.</p>
      <nav className="hg-pn" aria-label="اثر پیشین و پسین">
        {prev ? <Link to="/heritage/$slug" params={{ slug: prev.slug }}>‹ {prev.name}</Link> : <span />}
        {next ? <Link to="/heritage/$slug" params={{ slug: next.slug }}>{next.name} ›</Link> : <span />}
      </nav>
    </article>
  )
}
