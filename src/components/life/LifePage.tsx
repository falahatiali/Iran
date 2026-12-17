/* «زندگی من کنار تاریخ»: the form (a birth year) and the life line it opens: every year of the reader's life with
 * the entries the site holds for Iran in that year, by age. The line itself is made on the server
 * (server/life/line.ts); every entry links to its page and names its source. Steps go to the step log as
 * `life-line`; the birth year is logged by decade only. */
import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { tehranToday } from '../../data/festivals/upcoming'
import { fa } from '../../lib/format'
import { MIN_YEAR, type BirthCalendar } from '../../lib/birthday/date'
import {
  ageLabel, bornLabel, lifeFileName, lifeImagePath, lifePagePath, lifeParam, LIFE_SIZES, LIFE_STORE, lifeText, parseLifeParam, STAGES, stageOf,
  type LifeEvent, type LifeLine, type LifeSize, type LifeYear,
} from '../../lib/life/model'
import { yearPath } from '../../lib/retention/year'
import { step } from '../../lib/share/steps'
import { ShareCard } from '../share/ShareCard'
import './life.css'

const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
const decade = (l: Pick<LifeLine, 'born'>) => Math.floor(l.born / 10) * 10

export function LifeForm({ thisJalaliYear: built, compact }: { thisJalaliYear: number; compact?: boolean }) {
  // the page may have been built last year: the reader's own clock can only move the year forward
  const [thisJalaliYear, setNow] = useState(built)
  useEffect(() => { setNow(Math.max(built, tehranToday(new Date()).y)) }, [built])
  const navigate = useNavigate()
  const [calendar, setCalendar] = useState<BirthCalendar>('jalali')
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (compact) return
    try { const kept = localStorage.getItem(LIFE_STORE); if (kept && /^\d{4}g?$/.test(kept)) { setTyped(fa(kept.slice(0, 4))); setCalendar(kept.endsWith('g') ? 'gregorian' : 'jalali') } } catch { /* storage is off */ }
  }, [compact])
  const max = calendar === 'jalali' ? thisJalaliYear : thisJalaliYear + 621
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = parseLifeParam(`${toLatin(typed).trim()}${calendar === 'gregorian' ? 'g' : ''}`, thisJalaliYear)
    if (!q) { setError(`یک سال از ${fa(MIN_YEAR[calendar])} تا ${fa(max)} بنویس.`); step('life-line', 'bad-year', { calendar }); return }
    setError('')
    try { localStorage.setItem(LIFE_STORE, lifeParam(q)) } catch { /* storage is off */ }
    step('life-line', 'submit', { calendar, decade: Math.floor((q.calendar === 'jalali' ? q.year : q.year - 621) / 10) * 10 })
    void navigate({ to: '/life/$year', params: { year: lifeParam(q) } })
  }
  return (
    <form className="lf-form" onSubmit={submit} noValidate>
      <div className="lf-cal" role="radiogroup" aria-label="تقویم">
        {(['jalali', 'gregorian'] as const).map((c) => (
          <button key={c} type="button" role="radio" aria-checked={calendar === c} className={calendar === c ? 'is-on' : undefined} onClick={() => { setCalendar(c); setError('') }}>{c === 'jalali' ? 'خورشیدی' : 'میلادی'}</button>
        ))}
      </div>
      <label className="lf-year">
        <span>سال تولد</span>
        <input type="text" inputMode="numeric" maxLength={4} value={typed} placeholder={calendar === 'jalali' ? 'مثلاً ۱۳۶۵' : 'مثلاً ۱۹۸۶'} aria-invalid={!!error} aria-describedby="lf-err"
          onChange={(e) => { setTyped(e.target.value); setError('') }} />
      </label>
      <button type="submit" className="lf-btn is-primary">خط زندگی‌ام را بساز</button>
      <p id="lf-err" className="lf-err" role="alert">{error}</p>
    </form>
  )
}

export function LifeStart({ thisJalaliYear }: { thisJalaliYear: number }) {
  useEffect(() => { step('life-line', 'open', { view: 'form' }) }, [])
  return (
    <div className="lf-root">
      <header className="lf-hero">
        <p className="lf-kicker">زندگی من کنار تاریخ</p>
        <h1>وقتی تو بزرگ می‌شدی، در ایران چه می‌گذشت؟</h1>
        <p>سال تولدت را بنویس. از همان سال تا امروز، سال به سال و با سن خودت می‌بینی در تاریخ ایران چه ثبت شده است.</p>
      </header>
      <section className="lf-box lf-center"><LifeForm thisJalaliYear={thisJalaliYear} /></section>
      <p className="lf-note">فقط سال تولد لازم است و جایی ذخیره نمی‌شود؛ در نشانی صفحه‌ای می‌آید که خودت باز می‌کنی. هر رویداد از داده‌های منبع‌دار همین سایت است.</p>
    </div>
  )
}

function Event({ e, age }: { e: LifeEvent; age: number }) {
  const outside = /^https?:/.test(e.href)
  const src = e.sources[0]
  return (
    <li className="lf-event">
      <a href={e.href} {...(outside ? { rel: 'noopener', target: '_blank' } : {})} onClick={() => step('life-line', 'event-open', { age, where: outside ? 'wikipedia' : 'site' })}>{e.title}</a>
      <p className="lf-meta">
        {e.when && <span>{e.when}</span>}
        <span>از: {e.page}</span>
        {src && !outside && <span>منبع: {src.url ? <a href={src.url} rel="noopener" target="_blank" dir="auto">{src.title}</a> : <bdi>{src.title}</bdi>}</span>}
      </p>
    </li>
  )
}

/** years with nothing in the site's data, in a row, become one quiet line */
type Block = { kind: 'year'; y: LifeYear } | { kind: 'gap'; from: LifeYear; to: LifeYear }
function blocksOf(years: readonly LifeYear[]): Block[] {
  const out: Block[] = []
  for (const y of years) {
    const last = out[out.length - 1]
    if (y.events.length) out.push({ kind: 'year', y })
    else if (last?.kind === 'gap' && stageOf(last.to.age) === stageOf(y.age)) last.to = y
    else out.push({ kind: 'gap', from: y, to: y })
  }
  return out
}

export function LifePage({ line, thisJalaliYear }: { line: LifeLine; thisJalaliYear: number }) {
  useEffect(() => { step('life-line', 'open', { view: 'line', calendar: line.query.calendar, decade: decade(line), age: line.age }) }, [line])
  const stages = STAGES.filter((s) => line.age >= s.from)
  const birth = line.years[0]
  return (
    <div className="lf-root">
      <header className="lf-hero">
        <p className="lf-kicker">زندگی من کنار تاریخ</p>
        <h1>{bornLabel(line)}</h1>
        <p>از {fa(line.born)} تا {fa(line.now)} خورشیدی، داده‌های این سایت {fa(line.total)} رویداد منبع‌دار برای ایران دارد. این‌جا کنار سن تو چیده شده‌اند.</p>
      </header>

      <dl className="lf-stats">
        <div><dd>{fa(line.age)}</dd><dt>سال از تولدت</dt></div>
        <div><dd>{fa(line.total)}</dd><dt>رویداد ثبت‌شده</dt></div>
        <div><dd>{fa(line.years.filter((y) => y.events.length).length)}</dd><dt>سالِ پررویداد</dt></div>
      </dl>

      {line.rulers.length > 0 && (
        <section className="lf-box" aria-label="فرمانروایان">
          <h2 className="lf-h">چه کسی فرمان می‌راند؟</h2>
          <ul className="lf-rulers">
            {line.rulers.map((r) => (
              <li key={r.id}>
                <a href={r.href}>{r.name}</a> <span>({r.dynastyName})</span>
                <em>{r.fromAge === 0 ? 'از پیش از تولدت' : `از ${fa(r.fromAge)} سالگی‌ات`}{r.toAge == null ? '' : ` تا ${fa(r.toAge)} سالگی‌ات`}</em>
              </li>
            ))}
          </ul>
          <p className="lf-note">سال‌های هر فرمانروایی همان است که در صفحهٔ دودمان آمده.</p>
        </section>
      )}

      {stages.length > 1 && (
        <nav className="lf-jump" aria-label="پرش به دوره‌های زندگی">
          {stages.map((s) => <a key={s.id} href={`#lf-${s.id}`} onClick={() => step('life-line', 'stage-jump', { stage: s.id })}>{s.label}</a>)}
        </nav>
      )}

      <p className="lf-layer"><b>شواهد تاریخی.</b> هر سطر یکی از رویدادهای منبع‌دار سایت است، با نشانی صفحه و منبعش. این فهرست همهٔ تاریخ آن سال‌ها نیست؛ فقط آن چیزی است که تا امروز در سایت ثبت شده.</p>

      {stages.map((s) => {
        const years = line.years.filter((y) => y.age >= s.from && y.age <= s.to)
        if (!years.length) return null
        return (
          <section key={s.id} id={`lf-${s.id}`} className="lf-stage" aria-label={s.label}>
            <h2 className="lf-stage-h"><span>{s.label}</span><small>{fa(years[0].jalali)} تا {fa(years[years.length - 1].jalali)}</small></h2>
            <ol className="lf-line">
              {blocksOf(years).map((b) => b.kind === 'gap' ? (
                <li key={`g${b.from.jalali}`} className="lf-gap">
                  {b.from === b.to ? `${ageLabel(b.from.age)} (${fa(b.from.jalali)})` : `${fa(b.from.age)} تا ${fa(b.to.age)} سالگی (${fa(b.from.jalali)} تا ${fa(b.to.jalali)})`}: هنوز رویدادی در سایت ثبت نشده.
                </li>
              ) : (
                <li key={b.y.jalali} className="lf-year-row">
                  <h3><b>{ageLabel(b.y.age)}</b><span>{fa(b.y.jalali)} خورشیدی · {fa(b.y.gregorian)} میلادی</span></h3>
                  <ul>{b.y.events.map((e) => <Event key={e.id} e={e} age={b.y.age} />)}</ul>
                  {b.y.more > 0 && <a className="lf-more" href={yearPath({ calendar: 'jalali', year: b.y.jalali })} onClick={() => step('life-line', 'more-year', { age: b.y.age })}>{fa(b.y.more)} رویداد دیگر در سال {fa(b.y.jalali)}</a>}
                </li>
              ))}
            </ol>
          </section>
        )
      })}

      <section className="lf-box lf-center">
        <h2 className="lf-h">خط زندگی‌ات را بفرست</h2>
        <p className="lf-note">روی کارت فقط سال تولد و چند رویداد می‌آید. اگر نمی‌خواهی سال تولدت دیده شود، کارت را نفرست.</p>
        <ShareCard<LifeSize>
          feature="life-line" sizes={LIFE_SIZES} initial="story"
          image={(size) => lifeImagePath(line.query, size)} fileName={(size) => lifeFileName(line.query, size)}
          page={lifePagePath(line.query)} text={lifeText(line)} title="زندگی من کنار تاریخ ایران"
          facts={{ decade: decade(line), age: line.age }}
        />
      </section>

      <section className="lf-box lf-center">
        <h2 className="lf-h">یک سال دیگر</h2>
        <p className="lf-note">سال تولد مادر، پدر یا دوستت را هم امتحان کن.</p>
        <LifeForm thisJalaliYear={thisJalaliYear} compact />
        <a className="lf-btn" href={yearPath({ calendar: 'jalali', year: birth.jalali })}>همه‌چیز دربارهٔ سال {fa(birth.jalali)}</a>
      </section>
    </div>
  )
}
