import { warmth, type Feedback } from '../../lib/chistan/game'
import type { TimeWindow } from '../../lib/chistan/journey'
import { fa, year } from '../../lib/format'

const pct = (v: number) => `${(v * 100).toFixed(2)}%`

/** What the guesses so far have ruled out, drawn on a strip of every ruler in time order (oldest at the right, as a
 * Persian line reads): the lit part is where the answer can still be. It shows nothing the hints have not said. */
export function TimeStrip({ w, guesses, first, last }: { w: TimeWindow; guesses: readonly Feedback[]; first: number; last: number }) {
  const say = w.after && w.before ? <>میان <b>{w.after.name}</b> و <b>{w.before.name}</b></> : w.after ? <>پس از <b>{w.after.name}</b></> : w.before ? <>پیش از <b>{w.before.name}</b></> : null
  if (!say) return null
  const heat = new Map(guesses.map((f) => [f.id, warmth(f) ?? 'cold']))
  return (
    <section className="ch-time" aria-label="نوار زمان">
      <p className="ch-time-say">به قدرت رسیدنم {say} بود.</p>
      <div className="ch-time-bar" role="img" aria-label={`${fa(w.left)} فرمانروا هنوز در این بازه می‌گنجند`}>
        <span className="ch-time-win" style={{ insetInlineStart: pct(w.from), insetInlineEnd: pct(1 - w.to) }} />
        {w.marks.map((m) => <i key={m.id} className={`is-${heat.get(m.id) ?? 'cold'}`} style={{ insetInlineStart: pct(m.at) }} />)}
      </div>
      <p className="ch-time-ends"><span>{year(first)}</span><b data-testid="ch-time-left">{fa(w.left)} فرمانروا در این بازه</b><span>{year(last)}</span></p>
    </section>
  )
}
