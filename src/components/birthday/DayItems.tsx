/* The dated items of a birthday, as the page shows them: the births as cards with a round mark, the events as a list
 * in order of importance, the deaths folded away. Every item carries its date, «نزدیک روز تو» when it is not the very
 * day, and its source. */
import type { DayItem } from '../../lib/birthday/types'
import { fa } from '../../lib/format'

export function NearChip({ offset }: { offset: number }) {
  if (offset === 0) return null
  return <span className="bd-near" title={`${fa(Math.abs(offset))} روز ${offset > 0 ? 'پس از' : 'پیش از'} روز تو`}>نزدیک روز تو</span>
}

function Sources({ it }: { it: DayItem }) {
  const [first, ...rest] = it.sources
  return (
    <span className="bd-item-src">
      <a href={it.sourceUrl} target="_blank" rel="noopener noreferrer">منبع{first ? `: ${first.title.split(':')[0]}` : ''}</a>
      {rest.map((s, i) => s.url && <a key={i} href={s.url} target="_blank" rel="noopener noreferrer">{s.title.split(':')[0]}</a>)}
    </span>
  )
}

const ext = (it: DayItem) => (it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})

/** the first letter of a name, for the round mark (the site has no licensed portrait for most of them) */
const initial = (name: string) => name.replace(/^(سید|سیده|شاهزاده|شاه|میرزا|حاج|حاجی)\s+/, '').trim().charAt(0)

export function TwinCards({ items }: { items: DayItem[] }) {
  return (
    <ol className="bd-twins">
      {items.map((it) => (
        <li key={it.id} className="bd-twin" data-near={it.offset !== 0 || undefined}>
          <span className="bd-twin-mark" aria-hidden="true">{initial(it.title)}</span>
          <a className="bd-twin-name" href={it.href} {...ext(it)}>{it.title}</a>
          {it.about && <span className="bd-twin-about">{it.about}</span>}
          <span className="bd-twin-date">{it.date} <NearChip offset={it.offset} /></span>
          <Sources it={it} />
        </li>
      ))}
    </ol>
  )
}

export function EventList({ items }: { items: DayItem[] }) {
  return (
    <ol className="bd-events">
      {items.map((it) => (
        <li key={it.id} className="bd-event" data-kind={it.kind}>
          <div className="bd-event-year"><span className="bd-event-y">{it.date}</span><NearChip offset={it.offset} /></div>
          <div className="bd-event-body">
            <a className="bd-event-title" href={it.href} {...ext(it)}>{it.title}</a>
            {it.about && <p className="bd-event-meta">{it.about}</p>}
            <Sources it={it} />
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Remembered({ items }: { items: DayItem[] }) {
  return (
    <details className="bd-remember">
      <summary><span className="bd-h3">یادشان گرامی</span> <small>{fa(items.length)} درگذشت در همین روز</small></summary>
      <ol className="bd-remember-list">
        {items.map((it) => (
          <li key={it.id}>
            <a href={it.href} {...ext(it)}>{it.title}</a>
            {it.about && <span className="bd-remember-about">{it.about}</span>}
            <span className="bd-remember-date">{it.date}</span>
            <Sources it={it} />
          </li>
        ))}
      </ol>
    </details>
  )
}
