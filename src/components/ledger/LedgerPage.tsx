/* «دفتر حق»: one timeline of the moments when an ordinary owner's or person's rights, as the site's doors record
 * them, grew wider or narrower. The sentence and citations are the door entries' own (evidence); the direction tag and
 * its reason are the site's reading and sit apart, in a box of their own. Model: lib/rightsLedger/model.ts. */
import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { DIRS, THEMES, type Dir, type Theme } from '../../data/rightsLedger/tags'
import { fa } from '../../lib/format'
import { buildRows, byCentury, filterRows, running, type Century } from '../../lib/rightsLedger/model'
import { step } from '../../lib/share/steps'
import './ledger.css'

const ROWS = buildRows()

/** running balance as columns, oldest at the right (the page reads right to left); a plain count of rows */
function Balance({ cs }: { cs: readonly Century[] }) {
  const run = running(cs)
  const W = 640, H = 220, mid = 110, pad = 28
  const max = Math.max(1, ...run.map(Math.abs))
  const step_ = (W - 2 * pad) / Math.max(cs.length, 1)
  const label = `مانده‌ٔ جاری به تفکیک سده: ${cs.map((c, i) => `${c.label} ${fa(run[i])}`).join('، ')}`
  return (
    <figure className="lg-fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="lg-svg">
        <line x1={pad / 2} x2={W - pad / 2} y1={mid} y2={mid} stroke="currentColor" strokeOpacity=".4" />
        {cs.map((c, i) => {
          const x = W - pad - (i + 1) * step_ + step_ * 0.15
          const h = (Math.abs(run[i]) / max) * (mid - 34)
          const up = run[i] >= 0
          return (
            <g key={c.key}>
              <rect x={x} y={up ? mid - h : mid} width={step_ * 0.7} height={Math.max(h, 1.5)} rx="3" className={up ? 'lg-up' : 'lg-down'} />
              <text x={x + step_ * 0.35} y={up ? mid - h - 6 : mid + h + 14} textAnchor="middle" className="lg-num">{fa(run[i])}</text>
              <text x={x + step_ * 0.35} y={H - 6} textAnchor="middle" className="lg-cent">{c.label.replace('سدهٔ ', '')}</text>
            </g>
          )
        })}
      </svg>
      <figcaption className="lg-fine">مانده‌ٔ جاری: شمارش ساده، «گشوده‌تر» ‎+۱ و «تنگ‌تر» ‎−۱ و «دوپهلو» صفر، روی ردیف‌های همین دفتر. معیار سنجش تاریخ نیست و هر ردیف وزن یکسان دارد؛ به انتخاب ردیف‌ها بسته است.</figcaption>
      <details><summary>جدول همین نمودار</summary>
        <table className="lg-table"><thead><tr><th>سده</th><th>گشوده‌تر</th><th>تنگ‌تر</th><th>دوپهلو</th><th>مانده</th></tr></thead>
          <tbody>{cs.map((c, i) => <tr key={c.key}><td>{c.label}</td><td>{fa(c.open)}</td><td>{fa(c.narrow)}</td><td>{fa(c.mixed)}</td><td>{fa(run[i])}</td></tr>)}</tbody></table>
      </details>
    </figure>
  )
}

export function LedgerPage() {
  const [theme, setTheme] = useState<Theme | null>(null)
  const [dir, setDir] = useState<Dir | null>(null)
  useEffect(() => { step('rights-ledger', 'open') }, [])
  const rows = useMemo(() => filterRows(ROWS, { theme, dir }), [theme, dir])
  const cs = useMemo(() => byCentury(rows), [rows])
  const pick = <T,>(cur: T | null, v: T, set: (x: T | null) => void, kind: string) => { set(cur === v ? null : v); step('rights-ledger', 'filter', { kind }) }
  return (
    <main className="lg-root">
      <header className="lg-hero">
        <p className="lg-kicker">دفتر حق</p>
        <h1>حق مالک و حق آدمی در ایران: کِی گشوده‌تر شد، کِی تنگ‌تر؟</h1>
        <p>{fa(ROWS.length)} لحظه از صفحه‌های «سیاههٔ آزادی»، «قانون»، «مالکیت»، «مالیات» و «امتیازها»، به ترتیب زمان. هر ردیف جملهٔ خودِ همان صفحه را با منبعش می‌آورد؛ برچسب «گشوده‌تر / تنگ‌تر / دوپهلو» برداشت سایت است و جدا آمده.</p>
      </header>

      <section aria-label="پالایش" className="lg-filters">
        <div role="group" aria-label="موضوع" className="lg-chips">
          {(Object.keys(THEMES) as Theme[]).map((t) => <button key={t} type="button" className="lg-chip" aria-pressed={theme === t} onClick={() => pick(theme, t, setTheme, 'theme')}>{THEMES[t]}</button>)}
        </div>
        <div role="group" aria-label="جهت" className="lg-chips">
          {(Object.keys(DIRS) as Dir[]).map((d) => <button key={d} type="button" className="lg-chip" aria-pressed={dir === d} onClick={() => pick(dir, d, setDir, 'dir')}>{DIRS[d].label}</button>)}
        </div>
        <p className="lg-fine" role="status">{fa(rows.length)} ردیف</p>
      </section>

      {cs.length ? <Balance cs={cs} /> : null}

      {cs.length ? (
        <nav aria-label="پرش به سده" className="lg-jump">
          {cs.map((c) => <a key={c.key} href={`#${c.key}`}>{c.label}</a>)}
        </nav>
      ) : <p className="lg-fine">با این پالایش ردیفی نمانده؛ یکی را بردار.</p>}

      {cs.map((c) => (
        <section key={c.key} id={c.key} className="lg-century" aria-labelledby={`h-${c.key}`}>
          <h2 id={`h-${c.key}`} className="lg-h">{c.label}</h2>
          <ol className="lg-rows">
            {c.rows.map((r) => (
              <li key={r.id} className="lg-row">
                <div className="lg-ev">
                  <p className="lg-when">{r.when}</p>
                  <p className="lg-said"><Link to={r.href}>{r.name}</Link>: {r.said}</p>
                  <details className="lg-refs"><summary>منبع‌ها</summary><ul>{r.refs.map((x) => <li key={x}>{x}</li>)}</ul></details>
                </div>
                <div className={`lg-read lg-${r.tag.dir}`}>
                  <p className="lg-readlabel">خوانش سایت: <strong>{DIRS[r.tag.dir].label}</strong></p>
                  <p>{r.tag.why}</p>
                  <p className="lg-fine">{r.tag.themes.map((t) => THEMES[t]).join('، ')}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="lg-note">
        <h2 className="lg-h">چه نیامده و چرا</h2>
        <p>پیمان‌ها میان دولت‌هاست و در متن صفحه‌هایشان از حق یک مالک یا یک فرد سخنی نیست، پس به این دفتر نیامدند. ردیف‌هایی هم که صفحه‌شان جهت روشنی نمی‌دهد (مثلاً چگونگی چیدن دادگاه‌ها) ننشسته‌اند. این دفتر تاریخ را حکم نمی‌دهد؛ فقط آنچه سایت از پیش دارد در یک خط زمان می‌گذارد. «نگاه ما» در هر صفحه چارچوب مالکیت و آزادی فرد است و همان‌جا هم جدا از واقعیت آمده.</p>
      </section>
    </main>
  )
}
