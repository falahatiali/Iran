import { Link } from '@tanstack/react-router'
import { WOMAN_GROUPS, WOMEN, womenInOrder, type Woman } from '../../data/women'
import { fa } from '../../lib/format'
import './women.css'

export function WomenIndex() {
  return (
    <div className="wm mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="wm-kicker">بانوان ایران‌زمین</p>
        <h1 className="wm-h1">زنانی که در تاریخ ایران نامشان ماند</h1>
        <p className="wm-lede">{fa(WOMEN.length)} بانو، از دربار هخامنشی تا قلم و رأی در سدهٔ بیستم. هر کدام فقط با آنچه منبعش می‌گوید؛ چیزی که سندی ندارد نوشته نشده است.</p>
      </header>
      {WOMAN_GROUPS.map((g) => (
        <section key={g.id} className="wm-group" aria-labelledby={`wm-${g.id}`}>
          <h2 id={`wm-${g.id}`}>{g.title}</h2>
          <p className="wm-blurb">{g.blurb}</p>
          <ul className="wm-list">
            {womenInOrder().filter((w) => w.group === g.id).map((w) => (
              <li key={w.slug}>
                <Link to="/women/$slug" params={{ slug: w.slug }}>
                  <b>{w.name}</b>
                  <span className="wm-role">{w.role}{w.years && ` · ${w.years}`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function WomanPage({ woman: w }: { woman: Woman }) {
  const list = womenInOrder()
  const i = list.findIndex((x) => x.slug === w.slug)
  const prev = list[i - 1]; const next = list[i + 1]
  return (
    <article className="wm wm-one mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="wm-kicker"><Link to="/women">بانوان ایران‌زمین</Link></p>
        <h1 className="wm-h1">{w.name}</h1>
        <p className="wm-lede">{w.role}{w.years && ` · ${w.years}`}</p>
      </header>
      <div className="read wm-text">{w.text.map((t) => <p key={t}>{t}</p>)}</div>
      {w.ours && <aside className="wm-ours" aria-label="نگاه ما"><h2>نگاه ما</h2><p>{w.ours}</p></aside>}
      {w.see.length > 0 && (
        <section className="wm-see"><h2>در همین سایت</h2><ul>{w.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></section>
      )}
      <section className="wm-src"><h2>منبع</h2>
        <ul>{w.sources.map((s) => <li key={s.label}>{s.url ? <a href={s.url} rel="noopener noreferrer">{s.label}</a> : s.label}</li>)}</ul>
      </section>
      <nav className="wm-pn" aria-label="بانوی پیشین و پسین">
        {prev ? <Link to="/women/$slug" params={{ slug: prev.slug }}>‹ {prev.name}</Link> : <span />}
        {next ? <Link to="/women/$slug" params={{ slug: next.slug }}>{next.name} ›</Link> : <span />}
      </nav>
    </article>
  )
}
