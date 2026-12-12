/* The big clock: Tehran's time inside a ring of sixty ticks that fill with the seconds, under a pointed arch, with the
 * three dates of the day beneath it. */
import { fa } from '../../lib/format'
import { gregorianText, hijriText, jalaliText, weekdayName, type Day } from '../../lib/almanac/convert'
import { two, type Wall } from '../../lib/almanac/clock'

/** each digit in a box of one width, so a changing second never moves its neighbours */
function Digits({ text }: { text: string }) {
  return <>{[...text].map((c, i) => <span key={i} className={c === ':' ? 'al-colon' : 'al-dg'}>{c}</span>)}</>
}

const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i / 60) * Math.PI * 2
  const long = i % 5 === 0
  const r1 = long ? 86 : 90, r2 = 97
  return { x1: 100 + Math.sin(a) * r1, y1: 100 - Math.cos(a) * r1, x2: 100 + Math.sin(a) * r2, y2: 100 - Math.cos(a) * r2, long }
})

export function ClockCard({ wall, day }: { wall: Wall | null; day: Day | null }) {
  const s = wall?.s ?? 0
  return (
    <section className="al-clock" aria-label="ساعت و تاریخ امروز">
      <div className="al-dial" role="timer" aria-live="off" aria-label={wall ? `ساعت ${fa(`${two(wall.h)}:${two(wall.mi)}`)} به وقت تهران` : 'ساعت تهران'}>
        <svg viewBox="0 0 200 200" aria-hidden="true" className="al-ring" focusable="false">
          <g className="al-star">
            <rect x="52" y="52" width="96" height="96" />
            <rect x="52" y="52" width="96" height="96" transform="rotate(45 100 100)" />
          </g>
          {TICKS.map(({ long, ...t }, i) => <line key={i} {...t} className={`al-tick${wall && i <= s ? ' is-on' : ''}${wall && i === s ? ' is-now' : ''}${long ? ' is-long' : ''}`} />)}
        </svg>
        <div className="al-time" dir="ltr">
          <span className="al-hm"><Digits text={fa(wall ? `${two(wall.h)}:${two(wall.mi)}` : '۰۰:۰۰')} /></span>
          <span className="al-sec"><Digits text={fa(wall ? two(wall.s) : '۰۰')} /></span>
        </div>
        <p className="al-zone">به وقت تهران</p>
      </div>
      <div className="al-dates" aria-busy={!day}>
        {day ? (
          <>
            <p className="al-weekday">{weekdayName(day)}</p>
            <p className="al-jalali">{jalaliText(day.j)}</p>
            <ul className="al-chips">
              <li><span>میلادی</span>{gregorianText(day.g)}</li>
              <li><span>قمری</span>{hijriText(day.h)}{!day.hExact && <abbr title="برای این روز تقویم رسمی هنوز منتشر نشده است؛ تاریخ قمری تخمینی است و ممکن است یک روز جابه‌جا باشد."> *</abbr>}</li>
            </ul>
          </>
        ) : <div className="al-skel" />}
      </div>
    </section>
  )
}
