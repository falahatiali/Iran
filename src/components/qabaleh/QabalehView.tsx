/* «قباله‌خانه»: the list of case files and one case file. Each file keeps three layers apart: what the document says
 * (with its line numbers), what its editor adds, and the site's reading. Data: data/qabaleh/files.ts. */
import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { CASE_FILES, COWLEY_URL, KINDS, getCase } from '../../data/qabaleh/files'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import './qabaleh.css'

const WHERE_NOTE = 'همهٔ این سندها از پادگان آرامی‌زبان سین و الفانتین (اسوان) در مصرِ هخامنشی‌اند، نه از سرزمین ایران، و نویسندگان و طرف‌هایشان بیشتر آرامی و یهودی‌اند. از ایران خودش، قباله‌ای که چاپ و ترجمهٔ بازشدنی داشته باشیم نیافتیم؛ شاهدان و داوران هخامنشی در همین سندها نام می‌برند.'

export function QabalehPage() {
  useEffect(() => { step('qabaleh', 'open') }, [])
  return (
    <main className="qb-root">
      <header className="qb-hero">
        <p className="qb-kicker">قباله‌خانه</p>
        <h1>پروندهٔ قباله‌های واقعی: فروش، وام، ازدواج، دعوا</h1>
        <p>{fa(CASE_FILES.length)} سند خصوصی از سدهٔ پنجم پیش از میلاد، هر کدام با کیست و چه قرار شد، بها و شرط‌ها، شاهدان، چه حقی ساخته شد، و ارجاع دقیق. «آنچه سند می‌گوید» و «خوانش ما» جدا آمده‌اند.</p>
      </header>
      <p className="qb-note">{WHERE_NOTE}</p>
      <ol className="qb-list">
        {CASE_FILES.map((c) => (
          <li key={c.slug} className="qb-card">
            <p className="qb-kind">{KINDS[c.kind]} · {c.editorDate.split('؛')[0].split(' (')[0]}</p>
            <h2 className="qb-h"><Link to="/qabaleh/$slug" params={{ slug: c.slug }} onClick={() => step('qabaleh', 'open-case', { kind: c.kind })}>{c.title}</Link></h2>
            <p>{c.line}</p>
          </li>
        ))}
      </ol>
      <section className="qb-more">
        <h2 className="qb-h2">پیش از این در سایت</h2>
        <ul>
          <li><Link to="/primary/$slug" params={{ slug: 'elephantine-letter' }}>نامهٔ الفانتین</Link></li>
          <li><Link to="/ownership/$slug" params={{ slug: 'achaemenid-land-and-credit' }}>زمین و وام در دورهٔ هخامنشی</Link></li>
          <li><Link to="/archives">بایگانی تخت‌جمشید</Link></li>
          <li><Link to="/property">حقوق مالکیت در تاریخ ایران</Link></li>
        </ul>
        <h2 className="qb-h2">چه نیامده</h2>
        <p>قباله‌ای از ایرانِ ساسانی، اشکانی یا اسلامی، فروش و وصیت و اجارهٔ مستقل: برایشان چاپ یا ترجمه‌ای که بتوانیم کامل بخوانیم و دقیق ارجاع دهیم نداشتیم. نخواستیم به حدس بسازیم.</p>
      </section>
    </main>
  )
}

export function QabalehCasePage({ slug }: { slug: string }) {
  const c = getCase(slug)
  useEffect(() => { if (c) step('qabaleh', 'case', { kind: c.kind }) }, [c])
  if (!c) return null
  const i = CASE_FILES.findIndex((x) => x.slug === slug)
  const prev = CASE_FILES[i - 1], next = CASE_FILES[i + 1]
  return (
    <main className="qb-root">
      <nav className="qb-fine"><Link to="/qabaleh">قباله‌خانه</Link></nav>
      <header className="qb-hero">
        <p className="qb-kicker">{KINDS[c.kind]} · سند شمارهٔ {fa(c.no)} کاولی</p>
        <h1>{c.title}</h1>
        <p>{c.line}</p>
      </header>

      <section>
        <h2 className="qb-h2">کیست، کجا، کِی</h2>
        <ul>{c.who.map((w) => <li key={w}>{w}</li>)}</ul>
        <p><strong>تاریخ در خود سند:</strong> {c.docDate}</p>
        <p><strong>تاریخ ویراستار:</strong> {c.editorDate}</p>
        <p><strong>جا:</strong> {c.where}</p>
      </section>

      {c.terms.length ? (
        <section>
          <h2 className="qb-h2">بها و شرط‌ها، همان‌گونه که سند می‌دهد</h2>
          <table className="qb-table"><tbody>{c.terms.map((t) => <tr key={t.label}><th scope="row">{t.label}</th><td>{t.value}</td><td className="qb-fine">سطر {t.lines}</td></tr>)}</tbody></table>
        </section>
      ) : null}

      <section className="qb-says">
        <h2 className="qb-h2">آنچه سند می‌گوید</h2>
        <p className="qb-fine">برگردان فارسی ترجمهٔ انگلیسی کاولی؛ شمارهٔ سطرها از ترجمهٔ اوست. نام‌ها و واحدها را به همان شکل آورده‌ایم.</p>
        <ol>{c.says.map((s) => <li key={s.text}>{s.text} <span className="qb-fine">(سطر {s.lines})</span></li>)}</ol>
        <p><strong>حقی که ساخته می‌شود:</strong> {c.right}</p>
        <p><strong>کاتب:</strong> {c.scribe}</p>
        <p><strong>شاهدان:</strong> {c.witnesses}</p>
      </section>

      {c.editor?.length ? (
        <section className="qb-editor">
          <h2 className="qb-h2">آنچه ویراستار (کاولی) در یادداشت‌هایش می‌افزاید</h2>
          <p className="qb-fine">این‌ها نظر ویراستار است، نه متن سند.</p>
          {c.editor.map((e) => <p key={e}>{e}</p>)}
        </section>
      ) : null}

      <section className="qb-ours">
        <h2 className="qb-h2">خوانش ما</h2>
        <p>{c.ours}</p>
      </section>

      <section>
        <h2 className="qb-h2">منبع</h2>
        <p>{c.citation}. ترجمهٔ انگلیسی و نسخهٔ چاپی در <a href={COWLEY_URL} rel="noopener noreferrer" target="_blank">آرشیو اینترنت</a> بازشدنی است؛ چاپ ۱۹۲۳ در مالکیت عمومی است.</p>
        <p className="qb-fine">{WHERE_NOTE}</p>
      </section>

      <nav className="qb-pager" aria-label="سند پیشین و پسین">
        {prev ? <Link to="/qabaleh/$slug" params={{ slug: prev.slug }}>← {prev.title}</Link> : <span />}
        {next ? <Link to="/qabaleh/$slug" params={{ slug: next.slug }}>{next.title} →</Link> : null}
      </nav>
    </main>
  )
}
