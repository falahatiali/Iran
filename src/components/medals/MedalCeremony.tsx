/* The unlock: when the account holds a medal the reader has not seen yet, a card rises at the bottom of the screen, the
 * medal turns over like a coin and takes its metal, and a ring of light leaves it. It never covers the page or takes the
 * focus: the reader goes on reading. One at a time; «باشه» tells the account it was seen. Stills for readers who asked
 * for less motion. */
import { useSyncExternalStore } from 'react'
import { medalById } from '../../lib/medals/catalog'
import { GRADE_NAMES, type Grade } from '../../lib/medals/rules'
import { fa } from '../../lib/format'
import { MedalArt } from './MedalArt'
import { acknowledgeMedals, medalStore } from './medalStore'
import './medals.css'

const none: never[] = []
const SPARKS = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2
  return { dx: `${Math.round(Math.cos(a) * 52)}px`, dy: `${Math.round(Math.sin(a) * 52)}px` }
})

export function MedalCeremony() {
  const all = useSyncExternalStore(medalStore.subscribe, medalStore.all, () => none)
  const fresh = all.filter((m) => !m.seen)
  const current = fresh[0]
  const medal = current ? medalById(current.id) : null
  if (!current || !medal) return null
  const grade = current.grade as Grade
  const rest = fresh.length - 1
  return (
    <div className="mc-dock" data-testid="medal-ceremony">
      <div className="mc-card" role="dialog" aria-modal="false" aria-labelledby="mc-name" key={`${current.id}:${current.grade}`}>
        <div className="mc-stage" aria-hidden="true">
          <span className="mc-halo" />
          <span className="mc-halo" data-late="true" />
          {SPARKS.map((s, i) => <span key={i} className="mc-spark" style={{ '--dx': s.dx, '--dy': s.dy } as React.CSSProperties} />)}
          <div className="mc-stack">
            <MedalArt medal={medal} grade={0} />
            <MedalArt medal={medal} grade={grade} className="mc-over" />
          </div>
        </div>
        <div className="mc-text">
          <p className="mc-kicker">نشان تازه</p>
          <h2 className="mc-name" id="mc-name">{medal.name}</h2>
          <p className="mc-grade">{medal.dynasty ? `درجهٔ ${GRADE_NAMES[grade]}` : 'نشان بزرگ'}{rest > 0 ? ` · و ${fa(rest)} نشان دیگر` : ''}</p>
          <div className="mc-actions">
            <button type="button" className="mh-btn is-primary" onClick={() => void acknowledgeMedals([current.id])}>{rest > 0 ? 'نشان بعدی' : 'باشه'}</button>
            <a className="mh-btn" href={`/medals/${medal.id}`} onClick={() => void acknowledgeMedals(fresh.map((m) => m.id))}>ببینش</a>
          </div>
        </div>
      </div>
    </div>
  )
}
