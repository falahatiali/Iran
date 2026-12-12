import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { Dilemma } from '../../data/dilemmas'
import { DILEMMA_KEY, parseDilemma } from '../../lib/dilemma'
import './dilemma.css'

function usePick(slug: string) {
  const [pick, setPick] = useState<string | null>(null)
  useEffect(() => { setPick(parseDilemma(localStorage.getItem(DILEMMA_KEY)).picks[slug] ?? null) }, [slug])
  const choose = (id: string) => {
    const state = parseDilemma(localStorage.getItem(DILEMMA_KEY))
    localStorage.setItem(DILEMMA_KEY, JSON.stringify({ v: 1, picks: { ...state.picks, [slug]: id } }))
    setPick(id)
  }
  const again = () => {
    const state = parseDilemma(localStorage.getItem(DILEMMA_KEY))
    const picks = Object.fromEntries(Object.entries(state.picks).filter(([k]) => k !== slug))
    localStorage.setItem(DILEMMA_KEY, JSON.stringify({ v: 1, picks }))
    setPick(null)
  }
  return { pick, choose, again }
}

export function DilemmaIndex({ dilemmas }: { dilemmas: readonly Dilemma[] }) {
  return (
    <div className="dl mx-auto max-w-3xl px-4 py-12">
      <p className="dl-kicker">دوراهی تاریخ</p>
      <h1 className="dl-h1">جای فرمانروا بنشین، بعد ببین چه شد</h1>
      <p className="dl-lede">هر دوراهی تصمیمی است که یک فرمانروا یا سردار راستی راستی گرفت. اول انتخاب می‌کنی، بعد می‌بینی منبع‌ها چه می‌گویند. راهی که رفته نشد را بی‌دلیل پر نمی‌کنیم: اگر منبعی نگوید چه می‌شد، می‌نویسیم «نمی‌دانیم».</p>
      <ul className="dl-list">
        {dilemmas.map((d) => (
          <li key={d.slug}>
            <Link to="/dilemma/$slug" params={{ slug: d.slug }} className="dl-card">
              <span className="dl-when">{d.when} · {d.who}</span>
              <span className="dl-title">{d.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function DilemmaView({ dilemma: d }: { dilemma: Dilemma }) {
  const { pick, choose, again } = usePick(d.slug)
  const chosen = d.options.find((o) => o.id === pick)
  const taken = d.options.find((o) => o.taken)!
  return (
    <article className="dl mx-auto max-w-3xl px-4 py-12">
      <p className="dl-kicker"><Link to="/dilemma">دوراهی تاریخ</Link> · {d.when}</p>
      <h1 className="dl-h1">{d.title}</h1>
      {d.setting.map((p) => <p key={p} className="dl-p">{p}</p>)}

      <div className="dl-roads" role="group" aria-label="دو راه پیش رو">
        {d.options.map((o) => (
          <button key={o.id} type="button" className="dl-road" aria-pressed={pick === o.id} disabled={pick !== null} onClick={() => choose(o.id)}>
            {o.label}
          </button>
        ))}
      </div>

      {chosen && (
        <section aria-labelledby="dl-answer" className="dl-answer" aria-live="polite">
          <h2 id="dl-answer" className="dl-h2">{chosen.taken ? 'همان راهی را رفتی که او رفت' : `او راه دیگری رفت: «${taken.label}»`}</h2>
          <h3 className="dl-h3">{chosen.label}</h3>
          <p className="dl-p">{chosen.known}</p>
          {!chosen.taken && <p className="dl-p">{taken.known}</p>}
          <h3 className="dl-h3">آنچه رخ داد</h3>
          {d.outcome.map((p) => <p key={p} className="dl-p">{p}</p>)}
          <p className="dl-caution"><b>احتیاط:</b> {d.caution}</p>
          {d.reading && <p className="dl-reading"><span className="dl-tag">برداشت ما</span> {d.reading}</p>}
          <ul className="dl-read">
            {d.read.map((r) => <li key={r.href}><a href={r.href}>{r.label} ←</a></li>)}
          </ul>
          <button type="button" className="dl-again" onClick={again}>از نو انتخاب کنم</button>
        </section>
      )}
      <p className="dl-note">انتخاب تو فقط در همین مرورگر می‌ماند.</p>
    </article>
  )
}
