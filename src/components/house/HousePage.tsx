/* «خانه و حریم»: a simplified plan of a rich courtyard house and four walks through it. The plan lights what the walker
 * has passed, marks what stayed closed, and every step says who says so. Works by tap and keyboard; the steps are an
 * ordered list. Data: data/house (two Iranica articles); model: lib/house. */
import { useEffect, useState } from 'react'
import { BOYS, HONEST, NAMES, PARTS, PLAN_LABEL, SOURCES, WALKS, part, type Cite } from '../../data/house/house'
import { faNum } from '../../lib/safarnameh/model'
import { markWord, stateAt } from '../../lib/house/model'
import { step } from '../../lib/share/steps'
import './house.css'

const Cited = ({ c }: { c: Cite }) => <a className="hs-cite" href={SOURCES[c].url} rel="noopener noreferrer" target="_blank">{c}: {SOURCES[c].short}</a>

export function HousePage() {
  const [w, setW] = useState(0)
  const [i, setI] = useState(0)
  const walk = WALKS[w]
  const st = stateAt(walk, i)
  useEffect(() => { step('house', 'open') }, [])
  const pick = (k: number) => { setW(k); setI(0); step('house', 'walk', { who: WALKS[k].id }) }
  return (
    <main className="hs-root">
      <header className="hs-hero">
        <p className="hs-kicker">خانه و حریم</p>
        <h1>در خانهٔ حیاط‌دار که می‌توانست تا کجا برود؟</h1>
        <p>چهار نفر را از در خانهٔ اعیانی می‌گذرانیم و می‌بینیم هر یک چه می‌دید و کجا راهش بسته بود. هر گام به یکی از دو مقالهٔ دانشنامهٔ ایرانیکا برمی‌گردد.</p>
      </header>

      <div role="tablist" aria-label="چه کسی؟" className="hs-tabs">
        {WALKS.map((x, k) => <button key={x.id} role="tab" type="button" aria-selected={k === w} className="hs-tab" onClick={() => pick(k)}>{x.who}</button>)}
      </div>
      <p className="hs-line">{walk.line}</p>

      <div className="hs-grid">
        <figure className="hs-fig">
          <svg viewBox="0 0 400 300" role="img" aria-label={`${PLAN_LABEL}. گام ${faNum(i + 1)}: ${part(walk.steps[i].part).name}`} className="hs-plan">
            <rect x="4" y="4" width="392" height="292" rx="10" className="hs-ground" />
            {PARTS.map((p) => (
              <g key={p.id} data-s={st[p.id]}>
                <rect x={p.box[0]} y={p.box[1]} width={p.box[2]} height={p.box[3]} rx="4" className="hs-part" />
                {st[p.id] === 'closed' ? <path d={`M${p.box[0] + 3} ${p.box[1] + 3}l${p.box[2] - 6} ${p.box[3] - 6}M${p.box[0] + p.box[2] - 3} ${p.box[1] + 3}l${-(p.box[2] - 6)} ${p.box[3] - 6}`} className="hs-x" /> : null}
                <text x={p.box[0] + p.box[2] / 2} y={p.box[1] + p.box[3] / 2 + 3} textAnchor="middle" className="hs-name">{p.id === 'wall' ? 'در' : p.id === 'dalan' ? 'دالان' : p.id === 'curtain' ? 'پرده' : p.name.split(' ')[0]}</text>
              </g>
            ))}
          </svg>
          <figcaption>{PLAN_LABEL}. جای بخش‌ها نسبت به هم قراردادی است؛ منبع‌ها آن را نمی‌دهند. روشن: جایی که او رسیده؛ خط‌خورده: بسته بود.</figcaption>
        </figure>

        <section aria-label="گام‌ها">
          <ol className="hs-steps">
            {walk.steps.map((s, k) => (
              <li key={k} data-on={k === i ? '1' : '0'} data-mark={s.mark}>
                <button type="button" aria-current={k === i ? 'step' : undefined} onClick={() => setI(k)}>
                  <b>{part(s.part).name}</b> <span className="hs-mark">{markWord[s.mark]}</span>
                  <span className="hs-text">{s.text}</span>
                </button>
                {k === i ? <p className="hs-says"><Cited c={s.cite} /> می‌گوید: {part(s.part).says}</p> : null}
              </li>
            ))}
          </ol>
          <div className="hs-nav">
            <button type="button" className="hs-btn" disabled={i === 0} onClick={() => setI(i - 1)}>گام پیشین</button>
            <button type="button" className="hs-btn" disabled={i === walk.steps.length - 1} onClick={() => setI(i + 1)}>گام بعد</button>
          </div>
          {walk.unknown ? <p className="hs-fine">{walk.unknown}</p> : null}
        </section>
      </div>

      <section className="hs-more">
        <h2>یک نکتهٔ کوچک و یک نام</h2>
        <p>{BOYS}</p><p>{NAMES}</p>
        <h2>روراست باشیم</h2>
        <p>{HONEST}</p>
        <h2>منبع‌ها</h2>
        <ul>{(Object.keys(SOURCES) as Cite[]).map((c) => <li key={c}><a href={SOURCES[c].url} rel="noopener noreferrer" target="_blank">{SOURCES[c].full}</a></li>)}</ul>
      </section>
    </main>
  )
}
