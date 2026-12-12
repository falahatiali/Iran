import { Link } from '@tanstack/react-router'
import { INSCRIPTIONS, type Inscription } from '../../data/inscriptions'
import { fa } from '../../lib/format'
import './inscriptions.css'

export function InscriptionsIndex() {
  return (
    <div className="in mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="in-kicker">سنگ‌نبشته‌ها</p>
        <h1 className="in-h1">سندهایی که خودشان سخن می‌گویند</h1>
        <p className="in-lede">{fa(INSCRIPTIONS.length)} نوشتهٔ بزرگ ایران باستان بر سنگ و گل: کجاست، کی و به دست کی نوشته شده، به چه زبانی، و چه می‌گوید. برگردان کامل را فقط جایی می‌گذاریم که پروانهٔ آزادش را دیده باشیم؛ برای متن کامل، مرجع علمی هر کدام را آورده‌ایم.</p>
      </header>
      <ul className="in-list">
        {INSCRIPTIONS.map((i) => (
          <li key={i.slug}>
            <Link to="/inscriptions/$slug" params={{ slug: i.slug }}>
              <b>{i.name}</b>
              <span className="in-meta">{i.where} · {i.when} · {i.languages}</span>
              <span className="in-sum">{i.text[0]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function InscriptionPage({ item: i }: { item: Inscription }) {
  return (
    <article className="in in-one mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="in-kicker"><Link to="/inscriptions">سنگ‌نبشته‌ها</Link></p>
        <h1 className="in-h1">{i.name}</h1>
      </header>
      <dl className="in-facts">
        <div><dt>کجا</dt><dd>{i.where}</dd></div>
        <div><dt>کی</dt><dd>{i.when}</dd></div>
        <div><dt>به دست</dt><dd>{i.who}</dd></div>
        <div><dt>زبان</dt><dd>{i.languages}</dd></div>
        {i.siglum && <div><dt>نشانهٔ پژوهشی</dt><dd dir="ltr" lang="en">{i.siglum}</dd></div>}
      </dl>
      <div className="read in-text">{i.text.map((t) => <p key={t}>{t}</p>)}</div>
      {i.debate && <aside className="in-debate" aria-label="جای بحث"><h2>جای بحث</h2><p>{i.debate}</p></aside>}
      {i.ours && <aside className="in-ours" aria-label="نگاه ما"><h2>نگاه ما</h2><p>{i.ours}</p></aside>}
      {i.see.length > 0 && <section className="in-see"><h2>در همین سایت</h2><ul>{i.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></section>}
      <section className="in-refs"><h2>برای خواندن متن کامل</h2>
        <ul>{i.refs.map((r) => <li key={r} dir="auto">{r}</li>)}</ul>
        <p>نوشتهٔ بالا چکیده‌ای به زبان ساده است، نه برگردان. هر جا سایت برداشتی دارد زیر «نگاه ما» جدا آمده است.</p>
      </section>
    </article>
  )
}
