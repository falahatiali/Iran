/* «هم‌زادروز تو»: who was born on the reader's day, with where the date comes from. */
import { GREGORIAN_MONTHS, MONTHS } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import type { TwinMatch } from '../../lib/retention/twin'
import { Cites } from './Cites'

const offsetText = (n: number) => (n < 0 ? `${fa(-n)} روز پیش از زادروزت` : `${fa(n)} روز پس از زادروزت`)

export function TwinList({ twins, limit }: { twins: TwinMatch[]; limit?: number }) {
  const shown = limit ? twins.slice(0, limit) : twins
  return (
    <ul className="rt-twins">
      {shown.map((t) => (
        <li key={t.id} className="rt-twin" data-match={t.match}>
          <p className="rt-twin-name">{t.href ? <a href={t.href} {...(/^https?:/.test(t.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{t.name}</a> : t.name}</p>
          {t.role && <p className="rt-twin-role">{t.role}</p>}
          <p className="bd-event-meta">
            <span className="bd-chip">{t.match === 'near' ? offsetText(t.offset) : t.match === 'gregorian' ? 'هم‌روز میلادی' : 'هم‌روز خورشیدی'}</span>{' '}
            زاده {fa(t.jalali.d)} {MONTHS[t.jalali.m - 1]} {fa(t.jalali.y)} ({fa(t.born.d)} {GREGORIAN_MONTHS[t.born.m - 1]} {fa(t.born.y)})
          </p>
          <Cites list={t.sources} label="منبع تاریخ تولد" />
        </li>
      ))}
    </ul>
  )
}
