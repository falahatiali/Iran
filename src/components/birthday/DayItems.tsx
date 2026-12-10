/* The dated items of a birthday, as the page shows them: the births as cards with a round mark, the events as a list
 * in order of importance, the deaths folded away. Every item carries its date, «نزدیک روز تو» when it is not the very
 * day, and its source. */
import { useState } from 'react'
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

/** the first letter of a name, for the round mark (a portrait only where Commons has a freely licensed one) */
const initial = (name: string) => name.replace(/^(سید|سیده|شاهزاده|شاه|میرزا|حاج|حاجی)\s+/, '').trim().charAt(0)

/** The round mark of a twin: a free-licence portrait with its credit one tap (or hover) away, else the first letter. */
function Mark({ it }: { it: DayItem }) {
  const [open, setOpen] = useState(false)
  const p = it.portrait
  if (!p) return <span className="bd-twin-mark" aria-hidden="true">{initial(it.title)}</span>
  const credit = `عکس: ${p.author}، ${p.licence}`
  return (
    <>
      <span className="bd-twin-photo">
        <img src={p.src} width={112} height={112} loading="lazy" decoding="async" alt={`چهرهٔ ${it.title}`} />
        <button type="button" className="bd-credit-btn" aria-expanded={open} aria-label={`اعتبار عکس ${it.title}`} title={credit} onClick={() => setOpen(!open)}>©</button>
      </span>
      {open && (
        <span className="bd-credit" dir="auto">
          {credit} · <a href={p.source} target="_blank" rel="noopener noreferrer">ویکی‌انبار</a>
          {p.licenceUrl && <> · <a href={p.licenceUrl} target="_blank" rel="noopener noreferrer">پروانه</a></>}
        </span>
      )}
    </>
  )
}

export function TwinCards({ items }: { items: DayItem[] }) {
  return (
    <ol className="bd-twins">
      {items.map((it) => (
        <li key={it.id} className="bd-twin" data-near={it.offset !== 0 || undefined}>
          <Mark it={it} />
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
