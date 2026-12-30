/* «خط‌خوان»: one real line of an old manuscript a day. The reader types what they read (or reveals it word by word),
 * the page checks it against the verse in the site's own Divan, then shows the modern text, which can be hidden.
 * The line of the day depends on the reader's date, so it is chosen after the page loads. Model: lib/khat/model.ts. */
import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { LEAF } from '../../data/khat-khan/lines'
import { isoOf } from '../../lib/replay/engine'
import { archive, check, daysSince, lineOfDay, wordsOf, type Check } from '../../lib/khat/model'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import './khat.css'

export interface KhatItem { id: string; verse: string; level: 1 | 2 | 3; image: string; href: string }
const STORE = 'ih.khat.v1'
const MARKS = /[\u064B-\u0652\u0670\u0640]/g
const clean = (v: string) => v.replace(MARKS, '').replace('؛', '،')
const LEVEL = ['', 'ساده', 'کمی بلندتر', 'بلندتر']
const MSG: Record<Check['verdict'], string> = { exact: 'درست خواندی.', close: 'تقریباً درست است.', different: 'هنوز نه. دوباره نگاه کن یا کلمه به کلمه نشانش بده.', empty: 'اول چیزی بنویس.' }

export function KhatPage({ items }: { items: readonly KhatItem[] }) {
  const [day, setDay] = useState<number | null>(null)
  const [shown, setShown] = useState(0) // the line on screen: an index into items
  const [typed, setTyped] = useState('')
  const [result, setResult] = useState<Check | null>(null)
  const [reveal, setReveal] = useState(0)
  const [modern, setModern] = useState(false)
  const [solved, setSolved] = useState<string[]>([])

  useEffect(() => {
    const n = daysSince(isoOf(new Date())) ?? 0
    setDay(n); setShown(lineOfDay(n, items.length))
    try { const s: unknown = JSON.parse(localStorage.getItem(STORE) ?? '[]'); if (Array.isArray(s)) setSolved(s.filter((x): x is string => typeof x === 'string').slice(0, 100)) } catch { /* storage denied */ }
    step('khat-khan', 'open')
  }, [items.length])

  const item = day === null ? null : items[shown]
  const words = useMemo(() => (item ? wordsOf(clean(item.verse)) : []), [item])
  const past = day === null ? [] : archive(day, items.length)
  const pick = (i: number) => { setShown(i); setTyped(''); setResult(null); setReveal(0); setModern(false); step('khat-khan', 'archive') }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!item) return
    const r = check(typed, item.verse)
    setResult(r)
    if (r.verdict === 'exact' || r.verdict === 'close') {
      setModern(true)
      step('khat-khan', 'read', { level: item.level, verdict: r.verdict })
      if (!solved.includes(item.id)) {
        const s = [...solved, item.id]; setSolved(s)
        try { localStorage.setItem(STORE, JSON.stringify(s)) } catch { /* storage denied */ }
      }
    } else step('khat-khan', 'try', { level: item.level })
  }
  const ok = result?.verdict === 'exact' || result?.verdict === 'close'

  return (
    <main className="kk-root">
      <header className="kk-hero">
        <p className="kk-kicker">خط‌خوان</p>
        <h1>خط قدیمی را بخوان، روزی یک خط</h1>
        <p>هر روز یک خط واقعی از یک نسخهٔ خطی. هر چه می‌خوانی بنویس، یا کلمه‌به‌کلمه نشانش بده. بعد متن امروزی را می‌بینی.</p>
      </header>

      {!item ? <p className="kk-fine" aria-live="polite">&nbsp;</p> : (
        <section aria-labelledby="kk-line">
          <h2 id="kk-line" className="kk-h">{shown === lineOfDay(day ?? 0, items.length) ? 'خط امروز' : 'یک خط از روزهای پیش'} <span className="kk-lvl">({LEVEL[item.level]})</span></h2>
          <figure className="kk-fig">
            <img src={item.image} alt="یک خط دست‌نویس به نستعلیق از یک نسخهٔ خطی؛ متنش را پس از تلاش نشان می‌دهیم" width={720} height={240} loading="eager" />
            <figcaption>
              {LEAF.title}. {LEAF.library}؛ شمارهٔ نسخه {LEAF.shelfmark}؛ {LEAF.date}؛ خط: {LEAF.script}. <a href={LEAF.sourceUrl} rel="noopener noreferrer" target="_blank">پرونده</a> · <a href={LEAF.licenceUrl} rel="noopener noreferrer" target="_blank">پروانه: {LEAF.licence}</a>
            </figcaption>
          </figure>

          <form className="kk-form" onSubmit={submit}>
            <label htmlFor="kk-in">آنچه می‌خوانی را اینجا بنویس</label>
            <textarea id="kk-in" rows={2} value={typed} dir="rtl" onChange={(e) => { setTyped(e.target.value); setResult(null) }} spellCheck={false} />
            <div className="kk-row">
              <button type="submit" className="kk-btn">بررسی کن</button>
              <button type="button" className="kk-link" disabled={reveal >= words.length} onClick={() => { setReveal((r) => r + 1); step('khat-khan', 'reveal') }}>کلمهٔ بعدی را نشان بده</button>
            </div>
            {result ? <p className={`kk-msg${ok ? ' is-ok' : ''}`} role="status">{MSG[result.verdict]}{result.verdict === 'close' && result.missed.length ? ` فرق در: ${result.missed.map(clean).join('، ')}` : ''}{result.verdict === 'different' && result.missed.length && result.missed.length < words.length ? ` کلمه‌های نایافته: ${result.missed.map(clean).join('، ')}` : ''}</p> : <p className="kk-msg" role="status">&nbsp;</p>}
          </form>

          {reveal > 0 ? <p className="kk-words" aria-live="polite">{words.slice(0, reveal).join(' ')}{reveal < words.length ? ' …' : ''}</p> : null}

          <div className="kk-row">
            <button type="button" className="kk-link" aria-pressed={modern} onClick={() => setModern((m) => !m)}>{modern ? 'متن امروزی را پنهان کن' : 'متن امروزی را نشان بده'}</button>
          </div>
          {modern ? (
            <div className="kk-modern">
              <p lang="fa">{clean(item.verse)}</p>
              <p className="kk-fine">از دیوان حافظ در همین سایت: <Link to={item.href}>غزل کامل</Link>. املای نسخه ممکن است با متن امروزی فرق کند.</p>
              {ok ? <p className="kk-proud">تا یک دقیقه پیش نمی‌توانستی این خط را بخوانی.</p> : null}
            </div>
          ) : null}

          <p className="kk-fine">{fa(solved.length)} خط از {fa(items.length)} را تا حالا درست خوانده‌ای. این شمار فقط در همین مرورگر می‌ماند.</p>
        </section>
      )}

      {past.length > 1 ? (
        <nav className="kk-arch" aria-label="خط‌های روزهای پیش">
          <h2 className="kk-h">روزهای پیش</h2>
          <ul>
            {past.map((i, k) => <li key={`${i}-${k}`}><button type="button" className="kk-link" aria-current={i === shown ? 'true' : undefined} onClick={() => pick(i)}>{k === 0 ? 'امروز' : `${fa(k)} روز پیش`} · {LEVEL[items[i].level]}{solved.includes(items[i].id) ? ' ✓' : ''}</button></li>)}
          </ul>
        </nav>
      ) : null}
    </main>
  )
}
