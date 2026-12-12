import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { QUESTIONS } from '../../data/compass'
import { complete, route } from '../../lib/compass/compass'
import { fa } from '../../lib/format'
import './compass.css'

export function CompassPage() {
  const [answers, setAnswers] = useState<(number | null)[]>(() => QUESTIONS.map(() => null))
  const done = complete(answers)
  const stops = done ? route(answers) : []
  const pick = (q: number, o: number) => setAnswers((a) => a.map((v, i) => (i === q ? o : v)))
  return (
    <div className="cp mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="cp-kicker">قطب‌نما</p>
        <h1 className="cp-h1">از کجا شروع کنم؟</h1>
        <p className="cp-lede">چهار پرسش کوتاه جواب بده؛ پنج صفحه از همین سایت را برایت پشت‌سرهم می‌چینیم. چیزی جایی ثبت نمی‌شود.</p>
      </header>

      <form className="cp-form" onSubmit={(e) => e.preventDefault()}>
        {QUESTIONS.map((q, qi) => (
          <fieldset key={q.id} className="cp-q">
            <legend><span className="cp-n">{fa(qi + 1)}</span> {q.title}</legend>
            <div className="cp-opts">
              {q.options.map((o, oi) => (
                <label key={o.label} className={answers[qi] === oi ? 'cp-opt is-on' : 'cp-opt'}>
                  <input type="radio" name={q.id} checked={answers[qi] === oi} onChange={() => pick(qi, oi)} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </form>

      <section className="cp-result" aria-live="polite">
        {done ? (
          <>
            <h2>راه تو</h2>
            <ol>
              {stops.map((d, i) => (
                <li key={d.href}>
                  <span className="cp-step">{fa(i + 1)}</span>
                  <div>
                    <Link to={d.href}>{d.label}</Link>
                    <p>{d.why}</p>
                  </div>
                </li>
              ))}
            </ol>
            <button type="button" className="cp-again" onClick={() => setAnswers(QUESTIONS.map(() => null))}>دوباره از اول</button>
          </>
        ) : (
          <p className="cp-wait">{fa(answers.filter((a) => a != null).length)} از {fa(QUESTIONS.length)} پرسش جواب داده شد.</p>
        )}
      </section>
    </div>
  )
}
