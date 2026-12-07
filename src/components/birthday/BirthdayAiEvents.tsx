/* «بیشتر از این روز»: more events of the birthday, written by the AI from its own knowledge. It sits in its own frame
 * under «روایت هوش مصنوعی», after all the sourced sections, and always carries the badge «تولید هوش مصنوعی —
 * تأییدنشده» and a note that it may hold errors and is not part of the site's sourced data. It has no links and no
 * sources on purpose, so it cannot be mistaken for sourced material. It appears only when the AI actually returned
 * valid events: while it loads and on any failure (AI off, error, timeout, garbage, nothing valid, rate limited) it
 * renders nothing at all, so there is no placeholder, no message and no empty space. */
import { useEffect, useState } from 'react'
import type { BirthdayInput } from '../../lib/birthday/date'
import { AI_EVENT_CATEGORY_FA, aiEventsToShow, type AiDayEvent, type AiEventYear } from '../../lib/birthday/aiEvents'
import { fa } from '../../lib/format'
import { getBirthdayAiEvents } from '../../server/birthdayApi'
import { mutate } from '../comments/call'

/** null: nothing to show (not asked yet, loading, or any failure) */

const CATEGORY_ICON: Record<AiDayEvent['category'], string> = { iran: '✹', world: '◍', science: '✦', culture: '❦', birth: '❈', death: '✧' }

function yearLabel(y: AiEventYear, calendar: 'gregorian' | 'jalali') {
  const n = y.year < 0 ? `${fa(-y.year)} پیش از میلاد` : `${fa(y.year)} ${calendar === 'jalali' ? 'خورشیدی' : 'میلادی'}`
  return y.circa ? `حدود ${n}` : n
}

function Years({ e }: { e: AiDayEvent }) {
  const parts = [e.gregorian && yearLabel(e.gregorian, 'gregorian'), e.jalali && e.jalali.year > 0 && yearLabel(e.jalali, 'jalali')].filter(Boolean)
  if (!parts.length) return null
  return (
    <p className="bd-xday-years">
      {parts.map((p, i) => <span key={i} className="bd-xday-year">{p}</span>)}
    </p>
  )
}

export function BirthdayAiEvents({ birthday }: { birthday: BirthdayInput }) {
  const [events, setEvents] = useState<AiDayEvent[] | null>(null)
  const key = JSON.stringify([birthday.calendar, birthday.m, birthday.d, birthday.y ?? null])
  useEffect(() => {
    let live = true
    setEvents(null)
    const input = { calendar: birthday.calendar, m: birthday.m, d: birthday.d, y: birthday.y ?? null }
    mutate(getBirthdayAiEvents, { birthday: input }).then((r) => {
      if (!live) return
      setEvents(aiEventsToShow(r))
    }).catch(() => { if (live) setEvents(null) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  // only valid events show the section; nothing on the server-rendered page either (so never in what crawlers read)
  if (!events) return null
  return (
    <section className="bd-xday" aria-label="بیشتر از این روز" data-ai-unverified="true">
      <header className="bd-xday-head">
        <span className="bd-xday-badge"><span aria-hidden="true">⚠</span> تولید هوش مصنوعی — تأییدنشده</span>
        <h3 className="bd-xday-title">بیشتر از این روز</h3>
        <p className="bd-xday-note">این رویدادها را هوش مصنوعی از دانسته‌های خودش نوشته است. ممکن است خطا داشته باشند و بخشی از داده‌های منبع‌دار سایت نیستند.</p>
      </header>
      <ol className="bd-xday-list">
        {events.map((e, i) => (
          <li key={i} className="bd-xday-item" data-category={e.category}>
            <div className="bd-xday-meta">
              <span className="bd-xday-cat"><span aria-hidden="true">{CATEGORY_ICON[e.category]}</span> {AI_EVENT_CATEGORY_FA[e.category]}</span>
              <Years e={e} />
              {e.confidence === 'medium' && <span className="bd-xday-conf" title="مدل دربارهٔ این مورد کاملاً مطمئن نیست">اطمینان متوسط</span>}
            </div>
            <h4 className="bd-xday-item-title">{e.title}</h4>
            <p className="bd-xday-text">{e.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
