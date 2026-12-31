/* «ابجدیار»: the abjad value of a name or a line, letter by letter, and a check of a chronogram against a year. The
 * text and year travel in the link (?t=…&y=…); nothing is stored. Model: lib/abjad; source: Encyclopaedia Iranica «ABJAD». */
import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { chronogram, EXAMPLES, MNEMONIC, NOTES, readLetters, SOURCE, TABLE, total } from '../../lib/abjad/model'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import './abjad.css'

export function AbjadPage({ t = '', y }: { t?: string; y?: number }) {
  const navigate = useNavigate()
  const [text, setText] = useState(t)
  const [year, setYear] = useState(y ? String(y) : '')
  useEffect(() => { step('abjad', 'open') }, [])
  const marks = readLetters(text)
  const sum = total(marks)
  const target = /^\d{1,5}$/.test(year) ? Number(year) : null
  const chrono = target !== null && marks.length ? chronogram(text, target) : null
  const keep = (nt: string, ny: string) => navigate({ to: '/abjad', search: { ...(nt ? { t: nt } : {}), ...(/^\d{1,5}$/.test(ny) ? { y: Number(ny) } : {}) }, replace: true })
  const onText = (v: string) => { setText(v); keep(v, year); if (v && !text) step('abjad', 'count') }
  const onYear = (v: string) => { setYear(v.replace(/[^\d]/g, '').slice(0, 5)); keep(text, v) }
  return (
    <main className="ab-root">
      <header className="ab-hero">
        <p className="ab-kicker">ابجدیار</p>
        <h1>نامت چند می‌شود؟</h1>
        <p>حساب ابجد (حساب جُمَّل) به هر حرف عددی می‌دهد. نام یا مصراعی بنویس، ببین جمعش چند می‌شود و اگر مادّه‌تاریخ ساخته‌ای، با سال بسنج.</p>
      </header>
      <div className="ab-form">
        <label>نام، واژه یا مصراع<input value={text} onChange={(e) => onText(e.target.value)} lang="fa" dir="rtl" placeholder="مثلاً علی یا فوت اکبر شه" autoComplete="off" /></label>
        <label>سالِ مورد نظر (اختیاری)<input value={year} onChange={(e) => onYear(e.target.value)} inputMode="numeric" dir="ltr" placeholder="1014" autoComplete="off" /></label>
      </div>
      <div className="ab-examples">
        <span>نمونه‌ها از ایرانیکا:</span>
        {EXAMPLES.map((e) => <button type="button" key={e.text} onClick={() => { onText(e.text); if (e.value === 1014) onYear('1014') }}>{e.text}</button>)}
      </div>
      {marks.length ? (
        <section aria-live="polite" aria-labelledby="ab-res" className="ab-result">
          <h2 id="ab-res">جمع: <b data-testid="ab-sum">{fa(sum)}</b></h2>
          <ul className="ab-letters" aria-label="ارزش هر حرف">
            {marks.map((m, i) => <li key={i} data-kind={m.kind}><span>{m.ch}</span><small>{m.value === null ? (m.kind === 'novalue' ? 'بی‌ارزش' : '—') : fa(m.value)}</small></li>)}
          </ul>
          {chrono ? (
            <p data-testid="ab-chrono" className="ab-chrono" data-hit={chrono.hit ? '1' : '0'}>
              {chrono.hit ? `درست درمی‌آید: جمع و سال هر دو ${fa(chrono.value)} است.` : `جمع ${fa(chrono.value)} است و تا سال ${fa(target!)} ${fa(Math.abs(chrono.diff))} ${chrono.diff > 0 ? 'کم' : 'زیاد'} دارد.`}
            </p>
          ) : null}
        </section>
      ) : null}
      <section aria-labelledby="ab-tab">
        <h2 id="ab-tab">جدول ارزش حرف‌ها</h2>
        <p className="ab-fine">به ترتیب واژه‌های یادسپار «{MNEMONIC}»: نه حرف نخست یک تا نه، نه حرف بعد ده تا نود، ده حرف آخر صد تا هزار.</p>
        <ul className="ab-table">{TABLE.map((t) => <li key={t.letter}><span>{t.letter}</span><small>{fa(t.value)}</small></li>)}</ul>
      </section>
      <section aria-labelledby="ab-notes">
        <h2 id="ab-notes">چه چیزی را چگونه می‌شماریم</h2>
        <ul className="ab-notes">{NOTES.map((n) => <li key={n}>{n}</li>)}</ul>
        <p className="ab-fine">منبع جدول و مثال‌ها: <a href={SOURCE.url} rel="noopener noreferrer" target="_blank">{SOURCE.title}</a>، {SOURCE.author}. نمونه‌های بالا همان‌هایی است که مقاله خودش حساب کرده و آزمون‌های ما با آن‌ها می‌خواند.</p>
      </section>
    </main>
  )
}
