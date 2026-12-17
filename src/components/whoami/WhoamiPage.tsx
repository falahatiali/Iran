/* «تو کدام چهرهٔ تاریخی؟»: twelve questions, one at a time, then the figure the answers point to, with the reasons
 * taken from that figure's own page and its references, and a card to send. The answers stay in this browser and
 * inside the shared link (lib/whoami/model.ts). Steps go to the step log as `whoami`. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { KIND_LABEL, TRAIT_LABEL } from '../../data/whoami/figures'
import { QUESTIONS } from '../../data/whoami/questions'
import { cleanName, NAME_MAX } from '../../lib/birthday/cardName'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import { decodeAnswers, encodeAnswers, headline, isComplete, resultOf, WHO_SIZES, WHO_STORE, whoFileName, whoImagePath, whoPagePath, whoText, type Match, type Result, type WhoSize } from '../../lib/whoami/model'
import { ShareCard } from '../share/ShareCard'
import { useSettled } from '../share/useCardFile'
import './whoami.css'

const N = QUESTIONS.length

/** One figure with why: the sentences are the figure's page's own, the references too. */
export function FigureWhy({ match, lead }: { match: Match; lead?: string }) {
  const f = match.figure
  return (
    <div className="wh-why">
      {match.reasons.length > 0 && (
        <>
          <h3>{lead ?? 'چرا این چهره؟'}</h3>
          <ul className="wh-reasons">
            {match.reasons.map((r) => (
              <li key={r.trait}>
                <span className="wh-trait">{TRAIT_LABEL[r.trait]}</span>
                <q>{r.quote}</q>
              </li>
            ))}
          </ul>
          <p className="wh-layer"><b>از صفحهٔ او در سایت.</b> جمله‌های بالا عیناً از <a href={f.href}>صفحهٔ {f.name}</a> آمده است.</p>
        </>
      )}
      {f.facts.length > 0 && (
        <dl className="wh-facts">
          {f.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
      {f.refs.length > 0
        ? <div className="wh-refs"><b>منبع‌ها:</b><ul>{f.refs.map((r) => <li key={r} dir="auto">{r}</li>)}</ul></div>
        : <p className="wh-refs"><b>منبع‌ها:</b> در <a href={f.href}>صفحهٔ {f.name}</a> آمده است.</p>}
    </div>
  )
}

export function Near({ result, onOpen }: { result: Result; onOpen?: (id: string) => void }) {
  return (
    <ul className="wh-near">
      {result.near.map((m) => (
        <li key={m.figure.id}>
          <a href={m.figure.href} onClick={() => onOpen?.(m.figure.id)}>
            <b>{m.figure.name}</b>
            <span>{KIND_LABEL[m.figure.kind]} · {fa(m.percent)}٪ نزدیکی</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function WhoamiPage() {
  const [ans, setAns] = useState<(number | null)[]>(() => QUESTIONS.map(() => null))
  const [at, setAt] = useState(0)
  const [typed, setTyped] = useState('')
  const [returning, setReturning] = useState(false)
  const started = useRef(false)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let kept: number[] | null = null
    try { kept = decodeAnswers(localStorage.getItem(WHO_STORE)) } catch { /* storage is off */ }
    if (kept) { setAns(kept); setAt(N); setReturning(true) }
    step('whoami', 'open', { returning: !!kept })
  }, [])

  const done = at >= N && isComplete(ans)
  const result = useMemo(() => (done ? resultOf(ans as number[]) : null), [done, ans])
  const code = done ? encodeAnswers(ans as number[]) : null
  const name = cleanName(useSettled(typed, 600))

  const focusTop = () => requestAnimationFrame(() => top.current?.focus())
  const pick = (oi: number) => {
    if (!started.current) { started.current = true; step('whoami', 'start', {}) }
    step('whoami', 'answer', { q: at + 1, pick: oi + 1 })
    const next = ans.map((x, i) => (i === at ? oi : x))
    setAns(next)
    if (at + 1 >= N && isComplete(next)) {
      const r = resultOf(next)
      try { localStorage.setItem(WHO_STORE, encodeAnswers(next)) } catch { /* storage is off */ }
      step('whoami', 'result', { figure: r.best.figure.id, kind: r.best.figure.kind, percent: r.best.percent, trait: r.traits[0]?.trait ?? '' })
    }
    setAt(at + 1)
    focusTop()
  }
  const back = () => { step('whoami', 'back', { q: at + 1 }); setAt(Math.max(0, at - 1)); focusTop() }
  const again = () => {
    step('whoami', 'retake', { figure: result?.best.figure.id ?? '' })
    try { localStorage.removeItem(WHO_STORE) } catch { /* storage is off */ }
    started.current = false
    setAns(QUESTIONS.map(() => null)); setAt(0); setReturning(false); focusTop()
  }

  return (
    <div className="wh-root">
      <header className="wh-hero">
        <p className="wh-kicker">آزمون</p>
        <h1>تو کدام چهرهٔ تاریخ ایرانی؟</h1>
        {!result && <p>دوازده پرسش کوتاه. در پایان، از میان ۲۴ فرمانروا، اندیشمند و سخنور، کسی را می‌بینی که به تو نزدیک‌تر است، با دلیل و منبع.</p>}
      </header>

      <div ref={top} tabIndex={-1} className="wh-stage">
        {!result && (
          <section className="wh-box" aria-live="polite">
            <div className="wh-progress" role="progressbar" aria-valuemin={0} aria-valuemax={N} aria-valuenow={at} aria-label={`پرسش ${fa(Math.min(at + 1, N))} از ${fa(N)}`}>
              <i style={{ inlineSize: `${(at / N) * 100}%` }} />
            </div>
            <p className="wh-count">پرسش {fa(Math.min(at + 1, N))} از {fa(N)}</p>
            <fieldset className="wh-q" key={at}>
              <legend>{QUESTIONS[at].q}</legend>
              {QUESTIONS[at].options.map((o, oi) => (
                <button key={o.text} type="button" className={`wh-opt${ans[at] === oi ? ' is-on' : ''}`} aria-pressed={ans[at] === oi} onClick={() => pick(oi)}>{o.text}</button>
              ))}
            </fieldset>
            {at > 0 && <button type="button" className="wh-link" onClick={back}>→ پرسش پیش</button>}
          </section>
        )}

        {result && code && (
          <>
            <section className="wh-box wh-result" aria-labelledby="wh-res-h">
              <p className="wh-kicker">{returning ? 'نتیجهٔ پیشین تو' : 'نتیجهٔ تو'}</p>
              <p className="wh-lead">تو به</p>
              <h2 id="wh-res-h">{result.best.figure.name}</h2>
              <p className="wh-lead">نزدیک‌تری</p>
              <p className="wh-badge">{KIND_LABEL[result.best.figure.kind]} · {fa(result.best.percent)}٪ نزدیکی</p>
              <p className="wh-line">{result.best.figure.line}</p>
              <FigureWhy match={result.best} />
              <p><a className="wh-btn" href={result.best.figure.href} onClick={() => step('whoami', 'open-figure', { figure: result.best.figure.id, place: 'best' })}>بیشتر دربارهٔ {result.best.figure.name}</a></p>
            </section>

            <section className="wh-box" aria-labelledby="wh-me-h">
              <h2 id="wh-me-h" className="wh-h">پاسخ‌های تو چه می‌گوید</h2>
              <ul className="wh-bars">
                {result.traits.slice(0, 5).map((t) => (
                  <li key={t.trait}>
                    <span>{TRAIT_LABEL[t.trait]}</span>
                    <i aria-hidden="true"><b style={{ inlineSize: `${(t.points / result.traits[0].points) * 100}%` }} /></i>
                  </li>
                ))}
              </ul>
              <h3 className="wh-h3">دو چهرهٔ نزدیک دیگر</h3>
              <Near result={result} onOpen={(id) => step('whoami', 'open-figure', { figure: id, place: 'near' })} />
              <p className="wh-note"><b>این یک سرگرمی است، نه داوری تاریخ.</b> اینکه پاسخ‌هایت به کدام چهره می‌رسد، خوانش بازیگوشانهٔ این سایت است. ولی هر دلیلی که می‌بینی، جمله‌ای از صفحهٔ همان چهره است و منبعش همان‌جا آمده.</p>
            </section>

            <section className="wh-box wh-send" aria-labelledby="wh-send-h">
              <h2 id="wh-send-h" className="wh-h">کارت نتیجه‌ات را بفرست</h2>
              <label className="wh-name">
                <span>نام تو <small>(اختیاری)</small></span>
                <input type="text" value={typed} maxLength={NAME_MAX} autoComplete="given-name" placeholder="مثلاً سارا" onChange={(e) => setTyped(e.target.value)}
                  onBlur={() => { if (cleanName(typed)) step('whoami', 'name', { named: true }) }} />
              </label>
              <ShareCard<WhoSize>
                feature="whoami" sizes={WHO_SIZES} initial="story"
                image={(size) => whoImagePath(code, size, name)} fileName={(size) => whoFileName(result.best.figure, size)}
                page={whoPagePath(code, name)} text={whoText(result, name)} title={headline(result.best.figure, name)}
                facts={{ figure: result.best.figure.id, percent: result.best.percent, named: !!name }}
                note="دوستت با باز کردن پیوند، نتیجهٔ تو و دلیل‌هایش را می‌بیند و می‌تواند خودش هم آزمون بدهد."
              />
              <button type="button" className="wh-link" onClick={again}>دوباره از اول</button>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
