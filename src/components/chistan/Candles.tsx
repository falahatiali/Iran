import { MAX_GUESSES } from '../../lib/chistan/game'
import { fa } from '../../lib/format'

/** Six candles, one per guess: a wrong guess blows one out; the last one still burning flickers like a racing heart. */
export function Candles({ left }: { left: number }) {
  return (
    <div className={`ch-candles${left === 1 ? ' is-last' : ''}`} role="img" aria-label={`${fa(left)} شمع از ${fa(MAX_GUESSES)} هنوز روشن است`}>
      {Array.from({ length: MAX_GUESSES }, (_, i) => {
        const lit = i < left
        return (
          <span key={i} className={`ch-candle ${lit ? 'is-lit' : 'is-out'}`} style={{ ['--d' as string]: `${(i * 137) % 700}ms` }}>
            <span className="ch-flame" />
            <span className="ch-smoke" />
            <span className="ch-wax" />
          </span>
        )
      })}
    </div>
  )
}
