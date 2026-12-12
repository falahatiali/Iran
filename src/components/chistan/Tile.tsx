import type { Feedback } from '../../lib/chistan/game'
import { CheckIcon, EarlierIcon, LaterIcon } from './icons'

export const tileWords = (f: Feedback) => (f.correct ? 'درست' : `${f.sameDynasty ? 'همان دودمان' : 'دودمانی دیگر'}، ${f.direction === 'later' ? 'پاسخ پس از این حدس' : f.direction === 'earlier' ? 'پاسخ پیش از این حدس' : 'هم‌زمان'}`)

/** One guess as a small glazed tile: green for the answer, gold for the right dynasty, crimson for another; the arrow
 * points along the time strip to where the answer lies. */
export function Tile({ f, size = 16 }: { f: Feedback; size?: number }) {
  return (
    <span className={`ch-tile ${f.correct ? 'is-right' : f.sameDynasty ? 'is-close' : 'is-wrong'}`} aria-hidden="true">
      {f.correct ? <CheckIcon size={size} /> : f.direction === 'later' ? <LaterIcon size={size} /> : f.direction === 'earlier' ? <EarlierIcon size={size} /> : <b>=</b>}
    </span>
  )
}
