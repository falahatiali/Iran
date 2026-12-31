/* The illustrated Safarnameh: a contents page and the section pages, each with the map of the journey beside the
 * text. The text is Ganjoor's, whole, as stored once for the site (data/safarnameh/text.ts); the route, the places
 * and the little drawings are ours. Model: lib/safarnameh. Reading position stays in this browser. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Shamseh } from '../Ornament'
import { PLACES, STOPS, OFF_MAP, type Place } from '../../data/safarnameh/places'
import { loadKeep, saveKeep } from '../../lib/keepsake/store'
import { cleanPosition, faNum, hereAt, paragraphs, POS_STORE, SECTIONS, sectionPath, sentenceNaming, visitsIn, VISITS, type SectionText } from '../../lib/safarnameh/model'
import { step } from '../../lib/share/steps'
import { RouteMap } from './RouteMap'
import { Vignette } from './Vignette'
import './book.css'

export interface Titles { [n: number]: string }
const loadText = () => import('../../data/safarnameh/text').then((m) => m.SAFARNAMEH_TEXT)
const sourceOf = (p: Place) => (p.source.kind === 'site'
  ? { label: 'داده‌های شهرهای همین سایت', href: p.page }
  : { label: `ویکی‌داده، ${p.source.qid}`, href: `https://www.wikidata.org/wiki/${p.source.qid}` })

const HONEST = 'متن همان است که گنجور می‌دهد؛ گنجور چاپ یا تصحیح آن را نام نمی‌برد، پس ما هم نمی‌توانیم. تاریخ‌ها هجری قمری‌اند و همان‌گونه آمده‌اند که در متن است. نقشه و نقاشی‌های کوچک از ماست: خط راه ساده شده و کشیده‌ایم میان نشانه‌ها، نه راه واقعی کاروان.'

export function SafarnamehContents({ titles }: { titles: Titles }) {
  const [resume, setResume] = useState<number | null>(null)
  useEffect(() => { setResume(loadKeep(POS_STORE, cleanPosition)); step('safarnameh-book', 'open') }, [])
  const sure = PLACES.filter((p) => p.certainty === 'sure').length
  return (
    <main className="sb-root sb-contents">
      <header className="sb-cover">
        <Shamseh className="sb-seal" />
        <p className="sb-kicker">کتابخانهٔ تاریخ ایران</p>
        <h1>سفرنامهٔ ناصرخسرو</h1>
        <p className="sb-sub">هفت سال راه، از بلخ و مرو تا مصر و مکه و بازگشت؛ همهٔ {faNum(SECTIONS)} بخش، با نقشه‌ای که راه را همراه خواندن می‌کشد.</p>
        <div className="sb-cta">
          <Link to="/library/safarnameh/$n" params={{ n: '1' }} className="sb-btn" onClick={() => step('safarnameh-book', 'begin')}>از آغاز بخوان</Link>
          {resume && resume > 1 ? <Link to="/library/safarnameh/$n" params={{ n: String(resume) }} className="sb-btn sb-btn2" onClick={() => step('safarnameh-book', 'resume')}>ادامه از بخش {faNum(resume)}</Link> : null}
        </div>
      </header>
      <div className="sb-journey"><RouteMap section={SECTIONS} onPick={() => undefined} picked={null} /></div>
      <p className="sb-fine">{HONEST}</p>
      <section aria-labelledby="sb-toc" className="sb-toc">
        <h2 id="sb-toc">فهرست بخش‌ها</h2>
        <ol>{Array.from({ length: SECTIONS }, (_, i) => i + 1).map((n) => (
          <li key={n}><Link to="/library/safarnameh/$n" params={{ n: String(n) }}><b>{faNum(n)}</b> {titles[n]}</Link></li>
        ))}</ol>
      </section>
      <section className="sb-places" aria-labelledby="sb-pl">
        <h2 id="sb-pl">جاها و منبع مختصاتشان</h2>
        <p>{faNum(sure)} جای با موقعیت مطمئن و {faNum(PLACES.length - sure)} جای نامطمئن (با حلقهٔ توخالی، بیرون از خط راه) روی نقشه‌اند؛ هر کدام فقط در بخشی که متنش نامش را می‌برد. این‌ها را بدون موقعیت گذاشتیم، چون منبعی که بتوانیم نام ببریم نداشتیم:</p>
        <ul>{OFF_MAP.map((o) => <li key={o.name}><b>{o.name}</b> (بخش {faNum(o.section)}): {o.why}</li>)}</ul>
        <p>مختصات شهرهای ایران از داده‌های شهری همین سایت است و باقی از ویکی‌داده، با شمارهٔ مدخل کنار هر جا در نقشه. خط پایه از Natural Earth (مالکیت عمومی) است.</p>
      </section>
    </main>
  )
}

export function SafarnamehSection({ n, section, prev, next }: { n: number; section: SectionText; prev: { n: number; title: string } | null; next: { n: number; title: string } | null }) {
  const here = visitsIn(n)
  const [picked, setPicked] = useState<Place | null>(null)
  const [sentence, setSentence] = useState<{ text: string; inHeading: boolean; section: number } | null>(null)
  const [tall, setTall] = useState(false)
  const kind = (here[0] ?? hereAt(n))?.place.vignette ?? 'caravan'

  const pick = (p: Place) => {
    setPicked(p); step('safarnameh-book', 'place', { section: n })
    const v = VISITS.find((x) => x.place.id === p.id && x.stop.section <= n)!
    void loadText().then((all) => { const r = sentenceNaming(all[v.stop.section], p.name, v.stop.find); setSentence(r ? { ...r, section: v.stop.section } : null) })
  }
  useEffect(() => {
    saveKeep(POS_STORE, { section: n })
    step('safarnameh-book', 'section', { section: n })
    const first = visitsIn(n)[0]?.place
    if (first) { setPicked(first); void loadText().then((all) => { const v = visitsIn(n)[0]; const r = sentenceNaming(all[n], first.name, v.stop.find); setSentence(r ? { ...r, section: n } : null) }) } else { setPicked(null); setSentence(null) }
  }, [n])

  return (
    <main className="sb-root">
      <nav className="sb-crumbs" aria-label="مسیر"><Link to="/library/safarnameh">سفرنامهٔ ناصرخسرو</Link> › بخش {faNum(n)} از {faNum(SECTIONS)}</nav>
      <div className="sb-layout">
        <article className="sb-page">
          <header className="sb-opening">
            <Vignette kind={kind} />
            <p className="sb-num">بخش {faNum(n)}</p>
            <h1>{section.title}</h1>
            <Shamseh className="sb-rule" />
          </header>
          <div className="sb-text">{paragraphs(section).map((p, i) => <p key={i} className={i === 0 ? 'sb-first' : undefined}>{p}</p>)}</div>
          <nav className="sb-pager" aria-label="بخش‌ها">
            {next ? <Link to="/library/safarnameh/$n" params={{ n: String(next.n) }} className="sb-btn" rel="next" onClick={() => step('safarnameh-book', 'next')}>بخش {faNum(next.n)}: {next.title} ←</Link> : <Link to="/library/safarnameh" className="sb-btn">پایان سفر؛ به فهرست</Link>}
            {prev ? <Link to="/library/safarnameh/$n" params={{ n: String(prev.n) }} className="sb-btn sb-btn2" rel="prev">→ بخش {faNum(prev.n)}</Link> : null}
          </nav>
          <p className="sb-fine">{HONEST} <a href={`https://ganjoor.net/naserkhosro/safarname/sh${n}`} rel="noopener noreferrer" target="_blank">همین بخش در گنجور</a></p>
        </article>
        <aside className="sb-side" aria-label="نقشهٔ راه" data-tall={tall ? '1' : '0'}>
          <div className="sb-map-wrap">
            <RouteMap section={n} onPick={pick} picked={picked?.id ?? null} />
            <button type="button" className="sb-grow" aria-pressed={tall} onClick={() => setTall(!tall)}>{tall ? 'نقشهٔ کوچک' : 'نقشهٔ بزرگ‌تر'}</button>
          </div>
          <div className="sb-card" aria-live="polite">
            {picked ? (
              <>
                <h2>{picked.name}{picked.certainty === 'uncertain' ? <span className="sb-doubt">نامطمئن</span> : null}</h2>
                <p className="sb-modern">امروز: {picked.modern}</p>
                {sentence ? <><p className="sb-quote" lang="fa">«{sentence.text}»</p><p className="sb-fine">از بخش {faNum(sentence.section)}{sentence.inHeading ? ' (عنوان)' : ''}</p></> : null}
                {picked.note ? <p className="sb-fine">{picked.note}</p> : null}
                <p className="sb-fine">مختصات: {sourceOf(picked).label}.{' '}{picked.page ? <Link to="/city/$slug" params={{ slug: picked.page.replace('/city/', '') }}>صفحهٔ شهر در سایت</Link> : null}</p>
              </>
            ) : <p className="sb-fine">در این بخش جای تازه‌ای نیامده؛ کاروان همان‌جا که بود ایستاده است. روی هر نشانه بزن تا جمله‌اش از کتاب را ببینی.</p>}
          </div>
        </aside>
      </div>
    </main>
  )
}
export { STOPS, sectionPath }
