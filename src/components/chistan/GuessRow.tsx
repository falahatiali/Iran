import { squareOf, warmth, type Feedback, type Warmth } from '../../lib/chistan/game'
import { fa } from '../../lib/format'

const WARMTH: Record<Warmth, { label: string; level: number }> = {
  exact: { label: 'خودش است!', level: 5 },
  hot: { label: 'داغ', level: 4 },
  warm: { label: 'گرم', level: 3 },
  cool: { label: 'خنک', level: 2 },
  cold: { label: 'سرد', level: 1 },
}

/** «حدود دو سده» rather than «۲۰۳ سال»: the gap as a reader would say it. */
export function gapWords(gap: number): string {
  if (gap < 1) return 'هم‌زمان'
  if (gap < 100) return `${fa(gap)} سال`
  const c = Math.round(gap / 100)
  return `حدود ${['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده'][c] ?? fa(c)} سده`
}

/** The hint a wrong guess earns: dynasty, direction in time and, when known, how far. */
export function hintOf(f: Feedback): string {
  if (f.correct) return 'رازم را گشودید!'
  const dyn = f.sameDynasty ? 'از همان دودمان' : 'از دودمانی دیگر'
  if (f.direction === 'same') return `${dyn} · هم‌زمان به قدرت رسیدیم`
  const when = f.direction === 'later' ? 'پس از' : 'پیش از'
  return f.gap === undefined ? `${dyn} · من ${when} او به قدرت رسیدم` : `${dyn} · من ${gapWords(f.gap)} ${when} او به قدرت رسیدم`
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
