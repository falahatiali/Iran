/* «سال تولدت در تاریخ ایران»: the year's sourced events, who reigned, the notables born that year, and, for a thin
 * year, the closest years. */
import { Link } from '@tanstack/react-router'
import type { CSSProperties } from 'react'
import { fa, range } from '../../lib/format'
import type { YearEvent, YearInHistory } from '../../lib/retention/year'
import { Cites } from './Cites'

/** a link out of the site (a Wikipedia article) opens in a new tab */
const external = (href: string) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})

const yearLabel = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)

function EventList({ list, label }: { list: YearEvent[]; label: string }) {
  return (
    <ul className="rt-events" aria-label={label}>
      {list.map((e) => (
        <li key={e.id} className="rt-event">
          <p className="bd-event-meta"><span className="bd-chip">{yearLabel(e.y)}</span> {e.when ?? ''}</p>
          <a className="bd-event-title" href={e.href} {...external(e.href)}><span className="bd-event-page">{e.page}:</span> {e.title}</a>
          {e.body && <p className="bd-text">{e.body}</p>}
          <Cites list={e.sources} />
        </li>
      ))}
    </ul>
  )
}

export function YearInHistoryView({ data }: { data: YearInHistory }) {
  const span = data.gregorian[0] === data.gregorian[1] ? fa(data.gregorian[0]) : `${fa(data.gregorian[0])}–${fa(data.gregorian[1])}`
  const thin = data.before.length + data.after.length > 0
  return (
    <div className="rt-stack">
      <section className="bd-card" aria-label="سال تولد">
        <p className="bd-kicker">سال تولدت در تاریخ ایران</p>
        <h2 className="bd-h3">{data.calendar === 'jalali' ? `${fa(data.year)} خورشیدی · ${span} میلادی` : `${fa(data.year)} میلادی · ${fa(data.jalali)} خورشیدی`}</h2>
        {data.events.length > 0
          ? <p className="bd-text">{fa(data.events.length)} رویداد منبع‌دار از این سال در داده‌های سایت هست.</p>
          : <p className="bd-text">از خود این سال هنوز رویدادی در داده‌های منبع‌دار سایت نیست؛ چیزی هم از خودمان نمی‌سازیم.</p>}
        {data.events.length > 0 && <EventList list={data.events} label="رویدادهای این سال" />}
      </section>

      {data.rulers.length > 0 && (
        <section className="bd-card" aria-label="فرمانروایان آن سال">
          <p className="bd-kicker">در آن سال</p>
          <ul className="bd-rulers">
            {data.rulers.map((r) => (
              <li key={r.id}>
                <Link to="/king/$slug" params={{ slug: r.id }} className="bd-ruler" style={{ '--c': r.accent } as CSSProperties}>
                  <span className="bd-ruler-crown" aria-hidden="true">♛</span>
                  <span><b>{r.name}</b><small>{r.dynastyName} · {range(r.start, r.end)}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.born.length > 0 && (
        <section className="bd-card" aria-label="زادگان آن سال">
          <p className="bd-kicker">نامدارانی که آن سال زاده شدند</p>
          <ul className="rt-twins">
            {data.born.map((p) => (
              <li key={p.id} className="rt-twin">
                <p className="rt-twin-name"><a href={p.href} {...external(p.href)}>{p.name}</a></p>
                {p.about && <p className="rt-twin-role">{p.about}</p>}
                <p className="bd-event-meta">زاده {p.when}</p>
                <Cites list={p.sources} label="منبع" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {thin && (
        <section className="bd-card" aria-label="نزدیک‌ترین سال‌ها">
          <p className="bd-kicker">نزدیک‌ترین سال‌هایی که رویداد منبع‌دار دارند</p>
          {data.before.length > 0 && <><h3 className="rt-h4">پیش از آن</h3><EventList list={data.before} label="پیش از آن سال" /></>}
          {data.after.length > 0 && <><h3 className="rt-h4">پس از آن</h3><EventList list={data.after} label="پس از آن سال" /></>}
        </section>
      )}
    </div>
  )
}
