import { MAX_GUESSES } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { LEVELS } from './ClueCard'

/** The six clues as a row of seals: broken ones are open, the rest still wait under wax. */
export function Rail({ shown }: { shown: number }) {
  return (
    <ol className="ch-rail" aria-label={`سرنخ‌ها: ${fa(shown)} از ${fa(MAX_GUESSES)} گشوده`}>
      {Array.from({ length: MAX_GUESSES }, (_, i) => {
        const open = i < shown
        return (
          <li key={i} className={`ch-step ${open ? 'is-open' : 'is-locked'}${i === shown - 1 ? ' is-now' : ''}`}>
            <span className="ch-step-n">{fa(i + 1)}</span>
            <span className="ch-step-level">{LEVELS[i]}</span>
          </li>
        )
      })}
    </ol>
  )
}
