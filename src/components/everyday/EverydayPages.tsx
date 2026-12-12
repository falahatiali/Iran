import { Link } from '@tanstack/react-router'
import { PERIODS, type Period } from '../../data/everyday'
import { fa } from '../../lib/format'
import './everyday.css'

export function EverydayIndex() {
  return (
    <div className="ev mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="ev-kicker">روزگار مردم</p>
        <h1 className="ev-h1">مردم عادی چه می‌خوردند و چه می‌کردند؟</h1>
        <p className="ev-lede">تاریخ فقط شاه و جنگ نیست. {fa(PERIODS.length)} دوره، هر کدام با چند نکته از زندگی روزمره: خوراک، مزد، مالیات، قانون و پول، هر نکته با منبعش.</p>
      </header>
      <ol className="ev-list">
        {PERIODS.map((p) => (
          <li key={p.slug}>
            <Link to="/everyday/$slug" params={{ slug: p.slug }}>
              <b>{p.name}</b>
              <span className="ev-span">{p.span}</span>
              <span className="ev-sum">{p.lede}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function PeriodPage({ period: p }: { period: Period }) {
  const i = PERIODS.findIndex((x) => x.slug === p.slug)
  const prev = PERIODS[i - 1]; const next = PERIODS[i + 1]
  return (
    <article className="ev ev-one mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="ev-kicker"><Link to="/everyday">روزگار مردم</Link></p>
        <h1 className="ev-h1">{p.name}</h1>
        <p className="ev-span">{p.span}</p>
        <p className="ev-lede">{p.lede}</p>
      </header>
      <div className="ev-panels">
        {p.panels.map((x) => (
          <section key={x.title} className="ev-panel">
            <h2>{x.title}</h2>
            <p>{x.text}</p>
            <small>منبع: <span dir="auto">{x.src}</span></small>
          </section>
        ))}
      </div>
      {p.ours && <aside className="ev-ours" aria-label="نگاه ما"><h2>نگاه ما</h2><p>{p.ours}</p></aside>}
      {p.see.length > 0 && <section className="ev-see"><h2>در همین سایت</h2><ul>{p.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></section>}
      <nav className="ev-pn" aria-label="دورهٔ پیشین و پسین">
        {prev ? <Link to="/everyday/$slug" params={{ slug: prev.slug }}>‹ {prev.name}</Link> : <span />}
        {next ? <Link to="/everyday/$slug" params={{ slug: next.slug }}>{next.name} ›</Link> : <span />}
      </nav>
    </article>
  )
}
