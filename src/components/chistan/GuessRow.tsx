import { squareOf, warmth, type Feedback, type Warmth } from '../../lib/chistan/game'
import { hintOf } from '../../lib/chistan/hints'

const WARMTH: Record<Warmth, { label: string; level: number }> = {
  exact: { label: 'خودش!', level: 5 },
  hot: { label: 'داغ', level: 4 },
  warm: { label: 'گرم', level: 3 },
  cool: { label: 'خنک', level: 2 },
  cold: { label: 'سرد', level: 1 },
}

export function GuessRow({ f, n }: { f: Feedback; n: number }) {
  const w = warmth(f)
  return (
    <li className={`ch-guess ${f.correct ? 'is-right' : f.sameDynasty ? 'is-close' : 'is-wrong'}`} style={{ ['--i' as string]: n }}>
      <span className="ch-sq" aria-hidden="true">{squareOf(f)}</span>
      <span className="ch-guess-name">{f.name}</span>
      <span className="ch-guess-hint">{hintOf(f)}</span>
      {w && (
        <span className={`ch-heat is-${w}`} role="img" aria-label={`نزدیکی در زمان: ${WARMTH[w].label}`}>
          {[1, 2, 3, 4, 5].map((l) => <i key={l} className={l <= WARMTH[w].level ? 'is-on' : ''} />)}
          <b>{WARMTH[w].label}</b>
        </span>
      )}
    </li>
  )
}
