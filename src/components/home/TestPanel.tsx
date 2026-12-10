/* «حالت آزمایش» (only with ?test=1): switch between the two visitor modes, set the streak, fake a missed day, or
 * forget everything the home page saved. It writes the same storage the page reads, then reloads. */
import { useState } from 'react'
import { fa } from '../../lib/format'
import { clearCaravan, EMPTY_CARAVAN, readCaravan, writeCaravan, type CaravanState } from '../../lib/home/caravan'
import { runEnding } from '../../lib/home/fire'
import { addDays, localDay } from '../../lib/home/localDay'
import { browserStorage, remove } from '../../lib/safeStorage'
import { HOME_CHISTAN_KEY } from './ChistanChoice'

function returning(streakToday: number, lastDay: string): CaravanState {
  const s = browserStorage()
  const c = readCaravan(s)
  const today = localDay()
  return { ...EMPTY_CARAVAN, ...c, path: c.path ?? 'kings', startedOn: c.startedOn ?? today, firstStop: c.firstStop ?? { answeredOn: today, correct: true }, fire: { v: 1, days: runEnding(lastDay, streakToday) }, lastVisit: null }
}

export default function TestPanel() {
  const [open, setOpen] = useState(false)
  const [streak, setStreak] = useState(5)
  const apply = (fn: () => void) => () => { fn(); location.reload() }
  const s = browserStorage()
  const today = localDay()
  return (
    <aside className="hm-test" aria-label="حالت آزمایش" data-testid="test-panel">
      <button type="button" className="hm-test-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>حالت آزمایش</button>
      {open && (
        <div className="hm-test-body">
          {!s && <p className="hm-small">ذخیره‌سازی این مرورگر بسته است؛ صفحه همیشه حالت بازدیدکنندهٔ تازه را نشان می‌دهد.</p>}
          <div className="hm-test-row">
            <button type="button" className="hm-btn-s" onClick={apply(() => { clearCaravan(s); remove(s, HOME_CHISTAN_KEY) })}>بازدیدکنندهٔ تازه</button>
            <button type="button" className="hm-btn-s" onClick={apply(() => writeCaravan(s, returning(1, addDays(today, -1))))}>بازدیدکنندهٔ برگشته</button>
          </div>
          <label className="hm-test-row">
            <span>روزهای پیوسته: {fa(streak)}</span>
            <input type="range" min={1} max={40} value={streak} onChange={(e) => setStreak(+e.target.value)} />
          </label>
          <div className="hm-test-row">
            {/* yesterday's run of streak−1 days: today's visit makes it `streak` and plays the grow animation */}
            <button type="button" className="hm-btn-s" onClick={apply(() => writeCaravan(s, returning(streak - 1, addDays(today, -1))))}>رساندن به {fa(streak)} روز</button>
            <button type="button" className="hm-btn-s" onClick={apply(() => writeCaravan(s, returning(streak, addDays(today, -2))))}>یک روز غیبت</button>
          </div>
          <button type="button" className="hm-btn-s hm-btn-warn" onClick={apply(() => { clearCaravan(s); remove(s, HOME_CHISTAN_KEY) })}>پاک کردن همه</button>
        </div>
      )}
    </aside>
  )
}
