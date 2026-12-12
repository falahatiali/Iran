import type { ChistanState } from '../../lib/chistan/game'
import { unveiled } from '../../lib/chistan/journey'
import { fa } from '../../lib/format'

const METAL = ['زرین', 'زرین', 'سیمین', 'سیمین', 'مسین', 'مسین'] as const
const KIND = ['gold', 'gold', 'silver', 'silver', 'copper', 'copper'] as const

/** «تالار چهره‌ها»: a seal for every figure the reader has named; the fewer the guesses, the nobler the metal. Each
 * seal opens that figure's page. */
export function Hall({ state, pool }: { state: ChistanState; pool: number | null }) {
  const list = unveiled(state)
  return (
    <section className="ch-hall" aria-labelledby="ch-hall-h">
      <h2 id="ch-hall-h">تالار چهره‌ها</h2>
      <p className="ch-hall-count">{pool ? <><b>{fa(list.length)}</b> از {fa(pool)} چهره را شناخته‌اید</> : <><b>{fa(list.length)}</b> چهره را شناخته‌اید</>}</p>
      {list.length === 0 ? (
        <p className="ch-note">هر چهره‌ای را که بشناسید، مُهرش اینجا می‌نشیند: زرین با یک یا دو حدس، سیمین با سه یا چهار، مسین با پنج یا شش.</p>
      ) : (
        <ul className="ch-seals">
          {list.map((u) => (
            <li key={u.id}>
              <a href={`/king/${u.id}`} className={`ch-seal-coin is-${KIND[u.guesses - 1] ?? 'copper'}`}>
                <span className="ch-seal-face" aria-hidden="true">{[...u.name][0]}</span>
                <span className="ch-seal-name">{u.name}</span>
                <span className="ch-seal-metal">مُهر {METAL[u.guesses - 1] ?? 'مسین'} · {fa(u.guesses)} حدس</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
