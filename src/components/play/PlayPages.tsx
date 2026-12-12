import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { dynasties } from '../../data/dynasties'
import { DOORS } from '../../data/doors'
import { INSCRIPTIONS } from '../../data/inscriptions'
import { WOMEN } from '../../data/women'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { provinces } from '../../data/provinces'
import { COURSE } from '../../data/play/course'
import { ORDER_POOL, pickCards, type OrderCard } from '../../data/play/order'
import { RECORD_COUNTS, busiestCenturies, longestDynasties, longestReigns, mostRulers, type RecordRow } from '../../data/play/records'
import { WHO_QUESTIONS, whoResult } from '../../data/play/whoami'
import { fa, range, year } from '../../lib/format'
import { mulberry32, shuffle, tehranDaySeed } from '../../lib/play/rng'
import './play.css'

function Head({ kicker, h1, lede }: { kicker: string; h1: string; lede: string }) {
  return (
    <header>
      <p className="pl-kicker">{kicker}</p>
      <h1 className="pl-h1">{h1}</h1>
      <p className="pl-lede">{lede}</p>
    </header>
  )
}

/* ---------- رکوردها ---------- */
function RecordList({ title, rows, unit }: { title: string; rows: RecordRow[]; unit: string }) {
  return (
    <section className="pl-box">
      <h2>{title}</h2>
      <ol>
        {rows.map((r) => (
          <li key={r.label}>
            <span>{r.href ? <Link to={r.href as never}>{r.label}</Link> : r.label}{r.note && <small>{r.note}</small>}</span>
            <span className="pl-num">{fa(r.value)} {unit}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function RecordsPage() {
  return (
    <div className="pl mx-auto max-w-4xl px-4 py-12">
      <Head kicker="رکوردها" h1="کدام بزرگ‌ترین، کدام درازترین؟"
        lede={`رکوردهای تاریخ ایران، همه از داده‌های خود این سایت: ${fa(RECORD_COUNTS.rulers)} فرمانروا، ${fa(RECORD_COUNTS.dynasties)} دودمان و ${fa(RECORD_COUNTS.events)} رویداد.`} />
      <div className="pl-grid">
        <RecordList title="درازترین پادشاهی‌ها" rows={longestReigns()} unit="سال" />
        <RecordList title="بلندعمرترین دودمان‌ها" rows={longestDynasties()} unit="سال" />
        <RecordList title="بیشترین فرمانروا در یک دودمان" rows={mostRulers()} unit="فرمانروا" />
        <RecordList title="پرحادثه‌ترین سده‌ها" rows={busiestCenturies()} unit="رویداد" />
      </div>
      <p className="pl-note">همهٔ شمارش‌ها بر پایهٔ سال‌هایی است که در صفحه‌های سایت آمده؛ سال‌های پیش از هخامنشیان تقریبی‌اند و «سال پادشاهی» یعنی فاصلهٔ سال آغاز و پایان. دودمان‌هایی که شاخه‌های هم‌زمان دارند، با کل بازه شمرده شده‌اند.</p>
    </div>
  )
}

/* ---------- ردیف‌کن ---------- */
export function OrderPage() {
  const [seed, setSeed] = useState<number | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [done, setDone] = useState(false)
  useEffect(() => { setSeed(tehranDaySeed()) }, [])
  const cards = useMemo<OrderCard[]>(() => (seed === null ? [] : shuffle(pickCards(seed), mulberry32(seed + 7))), [seed])
  const truth = useMemo(() => [...cards].sort((a, b) => a.year - b.year), [cards])
  const correct = done ? picked.filter((id, i) => truth[i]?.id === id).length : 0
  const toggle = (id: string) => {
    if (done) return
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }
  const again = () => { setSeed(Math.floor(Math.random() * 1e9)); setPicked([]); setDone(false) }
  return (
    <div className="pl mx-auto max-w-3xl px-4 py-12">
      <Head kicker="ردیف‌کن" h1="کدام زودتر بود؟" lede={`پنج رویداد از ${fa(ORDER_POOL.length)} رویداد مهم سایت. به ترتیب زمان، از کهن‌ترین به تازه‌ترین، رویه‌رو را بزن تا شماره بگیرند.`} />
      {seed === null ? <p className="pl-note">در حال آماده‌سازی…</p> : (
        <>
          <ul className="pl-cards" aria-label="رویدادها">
            {cards.map((c) => {
              const i = picked.indexOf(c.id)
              const right = done && truth[i]?.id === c.id
              return (
                <li key={c.id}>
                  <button type="button" aria-pressed={i >= 0} onClick={() => toggle(c.id)}>
                    <span className={`pl-badge ${done ? (right ? 'pl-ok' : 'pl-bad') : ''}`}>{i >= 0 ? fa(i + 1) : ''}</span>
                    <span>{c.title}{done && <small className="pl-meta"> ({year(c.year)}، {c.dynasty})</small>}</span>
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="pl-row">
            <button type="button" className="pl-btn" disabled={picked.length !== cards.length || done} onClick={() => setDone(true)}>بررسی کن</button>
            <button type="button" className="pl-btn" onClick={() => { setPicked([]); setDone(false) }}>از نو</button>
            <button type="button" className="pl-btn" onClick={again}>بازی تازه</button>
          </div>
          {done && (
            <div className="pl-result" role="status">
              <b>{fa(correct)} از {fa(cards.length)} درست.</b> ترتیب درست:
              <ol>{truth.map((c) => <li key={c.id}>{c.title} ({year(c.year)})</li>)}</ol>
            </div>
          )}
        </>
      )}
      <p className="pl-note">بازی روزانه برای همه یکی است و هر روز عوض می‌شود. سال‌ها همان است که در صفحهٔ هر دودمان آمده.</p>
    </div>
  )
}

/* ---------- کدام فرمانروا؟ ---------- */
export function WhoPage() {
  const [ans, setAns] = useState<(number | null)[]>(() => WHO_QUESTIONS.map(() => null))
  const [shown, setShown] = useState(false)
  const full = ans.every((a) => a !== null)
  const res = shown && full ? whoResult(ans as number[]) : null
  return (
    <div className="pl mx-auto max-w-3xl px-4 py-12">
      <Head kicker="کدام فرمانروا؟" h1="کدام فرمانروا به تو نزدیک‌تر است؟" lede="شش پرسش کوتاه. این یک سرگرمی است، نه تاریخ: پاسخ‌ها فقط نشان می‌دهد سلیقهٔ تو به کدام یک از هشت فرمانروای نامدار نزدیک‌تر است." />
      <form onSubmit={(e) => { e.preventDefault(); if (full) setShown(true) }}>
        {WHO_QUESTIONS.map((q, qi) => (
          <fieldset className="pl-q" key={q.q}>
            <legend>{fa(qi + 1)}. {q.q}</legend>
            {q.options.map((o, oi) => (
              <label key={o.text}>
                <input type="radio" name={`q${qi}`} checked={ans[qi] === oi} onChange={() => { setShown(false); setAns((a) => a.map((x, i) => (i === qi ? oi : x))) }} />
                {o.text}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="pl-row"><button type="submit" className="pl-btn" disabled={!full}>نتیجه را نشانم بده</button></div>
      </form>
      {res && (
        <div className="pl-result" role="status">
          <b>{res[0].profile.name}</b>
          <p>{res[0].profile.line}</p>
          <p><Link to={res[0].profile.href as never}>بیشتر دربارهٔ {res[0].profile.name}</Link></p>
          <p className="pl-note">نزدیک بعدی: <Link to={res[1].profile.href as never}>{res[1].profile.name}</Link></p>
        </div>
      )}
    </div>
  )
}

/* ---------- شگفتی ---------- */
interface Pick { title: string; line: string; href: string }
const PICKS: readonly Pick[] = [
  ...DOORS.flatMap((d) => d.entries.map((e) => ({ title: e.name, line: e.line, href: `${d.path}/${e.slug}` }))),
  ...INSCRIPTIONS.map((i) => ({ title: i.name, line: i.text[0], href: `/inscriptions/${i.slug}` })),
  ...WOMEN.map((w) => ({ title: w.name, line: w.role, href: `/women/${w.slug}` })),
]
export function SurprisePage() {
  const [i, setI] = useState(0)
  useEffect(() => { setI(Math.floor(Math.random() * PICKS.length)) }, [])
  const p = PICKS[i]
  return (
    <div className="pl mx-auto max-w-3xl px-4 py-12">
      <Head kicker="شگفتی" h1="یک چیز تازه بگو" lede={`از میان ${fa(PICKS.length)} صفحهٔ سایت، هر بار یکی را برایت برمی‌داریم. اگر خوشت نیامد، دوباره بزن.`} />
      <div className="pl-result" role="status" aria-live="polite">
        <b>{p.title}</b>
        <p>{p.line}</p>
        <p><Link to={p.href as never}>بخوان</Link></p>
      </div>
      <div className="pl-row"><button type="button" className="pl-btn" onClick={() => setI((k) => (k + 1 + Math.floor(Math.random() * (PICKS.length - 1))) % PICKS.length)}>یکی دیگر</button></div>
    </div>
  )
}

/* ---------- نقشه‌بازی ---------- */
const ROUNDS = 10
export function MapGamePage() {
  const slugs = useMemo(() => provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s]), [])
  const [order, setOrder] = useState<string[]>([])
  const [at, setAt] = useState(0)
  const [score, setScore] = useState(0)
  const [state, setState] = useState<Record<string, 'right' | 'wrong'>>({})
  const [tries, setTries] = useState(0)
  useEffect(() => { setOrder(shuffle(slugs, Math.random).slice(0, ROUNDS)) }, [slugs])
  const target = order[at]
  const name = (s: string) => provinces.find((p) => p.slug === s)?.name ?? s
  const finished = order.length > 0 && at >= order.length
  const click = (s: string) => {
    if (!target || finished) return
    if (s === target) {
      setScore((x) => x + (tries === 0 ? 1 : 0))
      setState((m) => ({ ...m, [s]: 'right' }))
      setTimeout(() => { setState({}); setAt((a) => a + 1); setTries(0) }, 600)
    } else {
      setTries((t) => t + 1)
      setState((m) => ({ ...m, [s]: 'wrong' }))
      if (tries >= 1) { setState({ [target]: 'right' }); setTimeout(() => { setState({}); setAt((a) => a + 1); setTries(0) }, 900) }
    }
  }
  const restart = () => { setOrder(shuffle(slugs, Math.random).slice(0, ROUNDS)); setAt(0); setScore(0); setState({}); setTries(0) }
  return (
    <div className="pl mx-auto max-w-4xl px-4 py-12">
      <Head kicker="نقشه‌بازی" h1="استان را پیدا کن" lede={`${fa(ROUNDS)} پرسش: نام یک استان را می‌بینی و باید آن را روی نقشه بزنی. دو بار اشتباه، پاسخ را نشان می‌دهیم.`} />
      {finished ? (
        <div className="pl-result" role="status"><b>{fa(score)} از {fa(ROUNDS)}.</b> <button type="button" className="pl-btn" onClick={restart}>دوباره</button></div>
      ) : (
        <p className="pl-target" role="status" aria-live="polite">{target ? `«${name(target)}» کجاست؟ (${fa(at + 1)} از ${fa(ROUNDS)})` : '…'}</p>
      )}
      <svg className="pl-map" viewBox={`0 0 ${PROVINCE_MAP.width} ${PROVINCE_MAP.height}`} role="group" aria-label="نقشهٔ استان‌های ایران">
        {slugs.map((s) => (
          <path key={s} d={PROVINCE_SHAPES[s].d} data-state={state[s]} role="button" tabIndex={0} aria-label={name(s)}
            onClick={() => click(s)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(s) } }} />
        ))}
      </svg>
      <p className="pl-note">نقشه از مرزهای استان‌های geoBoundaries ساخته شده است (OpenStreetMap، ODbL). همان نقشهٔ صفحهٔ «ایران من».</p>
    </div>
  )
}

/* ---------- هفت روز با ایران ---------- */
const COURSE_KEY = 'iiraan-course'
export function CoursePage() {
  const [done, setDone] = useState<number[]>([])
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem(COURSE_KEY) ?? '[]')) } catch { /* storage denied */ }
  }, [])
  const mark = (d: number) => {
    const next = done.includes(d) ? done.filter((x) => x !== d) : [...done, d]
    setDone(next)
    try { localStorage.setItem(COURSE_KEY, JSON.stringify(next)) } catch { /* storage denied */ }
  }
  return (
    <div className="pl mx-auto max-w-3xl px-4 py-12">
      <Head kicker="هفت روز با ایران" h1="از هیچ تا تاریخ ایران، در هفت روز" lede="برای کسی که تازه آمده است: هر روز یک راه کوتاه، سه صفحه و یک پرسش. روز را که خواندی، بزن «خواندم»؛ پیشرفتت فقط در همین مرورگر می‌ماند." />
      <p className="pl-note">{fa(done.length)} از {fa(COURSE.length)} روز خوانده شد.</p>
      <ol className="pl-days">
        {COURSE.map((c) => (
          <li className="pl-day" key={c.day} data-done={done.includes(c.day)}>
            <h2>روز {fa(c.day)}: {c.title}</h2>
            <p>{c.intro}</p>
            <ul>{c.links.map((l) => <li key={l.href}><Link to={l.href as never}>{l.label}</Link></li>)}</ul>
            <p className="pl-ask">بیندیش: {c.ask}</p>
            <button type="button" className="pl-btn" aria-pressed={done.includes(c.day)} onClick={() => mark(c.day)}>{done.includes(c.day) ? 'خواندم ✓' : 'خواندم'}</button>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---------- برای معلم‌ها ---------- */
const ERAS: { id: string; title: string }[] = [
  { id: 'ancient', title: 'باستان' }, { id: 'classical', title: 'کلاسیک' }, { id: 'medieval', title: 'سده‌های میانه' },
  { id: 'early-modern', title: 'آغاز دوران نو' }, { id: 'modern', title: 'دوران نو' },
]
export function ClassroomPage() {
  const sample = useMemo(() => {
    const pool = dynasties.filter((d) => d.end !== null && d.capital && !/[،؛]/.test(d.capital))
    return shuffle(pool, mulberry32(7)).slice(0, 8)
  }, [])
  return (
    <div className="pl pl-sheet mx-auto max-w-4xl px-4 py-12">
      <Head kicker="برای معلم‌ها" h1="برگه‌های چاپی برای کلاس" lede="جدول دودمان‌ها و برگهٔ پرسش با پاسخنامه، همه از داده‌های خود سایت. دکمهٔ چاپ را بزن یا از منوی مرورگر چاپ کن؛ بخش‌های اضافی چاپ نمی‌شوند." />
      <div className="pl-row pl-noprint"><button type="button" className="pl-btn" onClick={() => window.print()}>چاپ</button></div>
      {ERAS.map((era) => (
        <section key={era.id}>
          <h2>{era.title}</h2>
          <table>
            <thead><tr><th>دودمان</th><th>سال‌ها</th><th>پایتخت</th></tr></thead>
            <tbody>
              {dynasties.filter((d) => d.era === era.id).map((d) => (
                <tr key={d.slug}><td>{d.name}</td><td>{range(d.start, d.end)}</td><td>{d.capital}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <section>
        <h2>برگهٔ پرسش</h2>
        <ol>
          {sample.map((d) => <li key={d.slug}>پایتخت دودمان «{d.name}» ({range(d.start, d.end)}) کجا بود؟ <span className="pl-blank" /></li>)}
        </ol>
      </section>
      <section className="pl-key">
        <h2>پاسخنامه</h2>
        <ol>{sample.map((d) => <li key={d.slug}>{d.name}: {d.capital}</li>)}</ol>
      </section>
      <p className="pl-note pl-noprint">منبع جدول: صفحهٔ هر دودمان در همین سایت. سال‌های پیش از هخامنشیان تقریبی‌اند.</p>
    </div>
  )
}
