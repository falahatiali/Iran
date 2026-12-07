/* «بیشتر از این روز»: more events of the birthday, written by the AI from its own knowledge. It sits in its own frame
 * under «روایت هوش مصنوعی», after all the sourced sections, and always carries the badge «تولید هوش مصنوعی —
 * تأییدنشده» and a note that it may hold errors and is not part of the site's sourced data. It has no links and no
 * sources on purpose, so it cannot be mistaken for sourced material. When AI is off it renders nothing; when it
 * fails, one calm line. */
import { useEffect, useState } from 'react'
import type { BirthdayInput } from '../../lib/birthday/date'
import { AI_EVENT_CATEGORY_FA, type AiDayEvent, type AiEventYear } from '../../lib/birthday/aiEvents'
import { fa } from '../../lib/format'
import { getBirthdayAiEvents } from '../../server/birthdayApi'
import { mutate } from '../comments/call'

type State = { s: 'idle' } | { s: 'loading' } | { s: 'off' } | { s: 'failed'; busy: boolean } | { s: 'ok'; events: AiDayEvent[] }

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
  const [state, setState] = useState<State>({ s: 'idle' })
  const key = JSON.stringify([birthday.calendar, birthday.m, birthday.d, birthday.y ?? null])
  useEffect(() => {
    let live = true
    setState({ s: 'loading' })
    const input = { calendar: birthday.calendar, m: birthday.m, d: birthday.d, y: birthday.y ?? null }
    mutate(getBirthdayAiEvents, { birthday: input }).then((r) => {
      if (!live) return
      if (r.ok && 'events' in r) setState({ s: 'ok', events: r.events })
      else if (!r.ok && 'reason' in r && r.reason === 'disabled') setState({ s: 'off' })
      else setState({ s: 'failed', busy: !r.ok && 'reason' in r && r.reason === 'busy' })
    }).catch(() => { if (live) setState({ s: 'failed', busy: false }) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  // nothing on the server-rendered page (so never in what crawlers or previews read), and nothing when AI is off
  if (state.s === 'off' || state.s === 'idle') return null
  return (
    <section className="bd-xday" aria-label="بیشتر از این روز" aria-busy={state.s === 'loading'} data-ai-unverified="true">
      <header className="bd-xday-head">
        <span className="bd-xday-badge"><span aria-hidden="true">⚠</span> تولید هوش مصنوعی — تأییدنشده</span>
        <h3 className="bd-xday-title">بیشتر از این روز</h3>
        <p className="bd-xday-note">این رویدادها را هوش مصنوعی از دانسته‌های خودش نوشته است. ممکن است خطا داشته باشند و بخشی از داده‌های منبع‌دار سایت نیستند.</p>
      </header>
      {state.s === 'loading' && (
        <div className="bd-xday-skeleton" aria-label="در حال یافتن رویدادهای بیشتر">
          <span /><span /><span />
        </div>
      )}
      {state.s === 'failed' && (
        <p className="bd-xday-calm" role="status">{state.busy ? 'هوش مصنوعی این لحظه سرش شلوغ است؛ کمی بعد دوباره سر بزن.' : 'رویدادهای بیشتر هوش مصنوعی الان در دسترس نیست. همهٔ آنچه بالاتر آمده از منابع است و کامل است.'}</p>
      )}
      {state.s === 'ok' && (
        <ol className="bd-xday-list">
          {state.events.map((e, i) => (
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
      )}
    </section>
  )
}
