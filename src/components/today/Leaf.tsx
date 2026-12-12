/* «برگ امروز»: one day of the year as a leaf of a tear-off wall calendar. The front tells one thing that happened
 * on this day, with its date as the source gives it, its sources, and (on a written leaf) «نگاه ما» apart from the
 * account. Under it, the rest of the day in short. */
import { MONTHS } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import { birthdayPath } from '../../lib/birthday/share'
import type { Leaf as LeafData, LeafItem } from '../../lib/today/types'

const KIND = { event: 'رویداد', birth: 'زادروز', death: 'درگذشت' } as const
const num = (n: number) => fa(n.toLocaleString('en-US').replace(/,/g, '٬'))
const out = (external: boolean) => (external ? { target: '_blank', rel: 'noopener noreferrer' } : {})

function Also({ it }: { it: LeafItem }) {
  return (
    <li data-kind={it.kind}>
      <span className="lf-also-year">{it.year}</span>
      <span className="lf-also-body">
        <span className="lf-also-kind">{KIND[it.kind]}</span>{' '}
        <a href={it.href} {...out(it.external)}>{it.title}</a>
        {it.about && <span className="lf-also-about">{it.about}</span>}
      </span>
    </li>
  )
}

/** `when`: the weekday and year, known only for the reader's own today */
export function Leaf({ leaf, when, heading: H = 'h1' }: { leaf: LeafData; when?: { weekday: string; year: number } | null; heading?: 'h1' | 'h2' }) {
  const l = leaf.lead
  const month = MONTHS[leaf.m - 1]
  return (
    <article className="lf-leaf" data-testid="leaf" data-key={leaf.key} data-own={l.own}>
      <div className="lf-bind" aria-hidden="true"><i /><span>ایران · برگ روز</span><i /></div>
      <div className="lf-perf" aria-hidden="true" />
      <header className="lf-head">
        <p className="lf-num" aria-hidden="true">{fa(leaf.d)}</p>
        <div className="lf-when">
          {when && <p className="lf-weekday">{when.weekday}</p>}
          <p className="lf-month"><span className="sr-only">{fa(leaf.d)} </span>{month}{when ? ` ${fa(when.year)}` : ''}</p>
          <p className="lf-greg">{leaf.gregorian}{when ? '' : ' (امسال)'}</p>
        </div>
      </header>
      <div className="lf-body">
        <p className="lf-meta">
          <span className="lf-chip">در همین روز</span>
          <span className="lf-date">{l.date}{l.ago > 0 ? ` · ${num(l.ago)} سال پیش` : ''}</span>
        </p>
        <H className="lf-title">{l.title}</H>
        <div className={l.portrait ? 'lf-story has-portrait' : 'lf-story'}>
          {l.portrait && (
            <figure className="lf-portrait">
              <img src={l.portrait.src} alt={l.title} width={96} height={120} loading="eager" decoding="async" />
              <figcaption>عکس: {l.portrait.author}، {l.portrait.licence}</figcaption>
            </figure>
          )}
          {l.text && <p className="lf-text">{l.text}</p>}
        </div>
        {l.lens && (
          <aside className="lf-lens" aria-label="نگاه ما">
            <b>نگاه ما</b>
            <p>{l.lens}</p>
          </aside>
        )}
        <details className="lf-src">
          <summary>{l.sourceCalendar ? 'منبع و تاریخ' : 'منبع'}</summary>
          {l.sourceCalendar && <p>این تاریخ به گاه‌شماری خودِ منبع است (میلادی)، نه خورشیدی.</p>}
          <ul>{l.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}</li>)}</ul>
        </details>
        <a className="lf-go" href={l.href} {...out(l.external)}>{l.hrefLabel}</a>
        {leaf.also.length > 0 && (
          <section className="lf-also" aria-labelledby="lf-also-h">
            <h2 id="lf-also-h">هم‌روزهای دیگر</h2>
            <ul>{leaf.also.map((it) => <Also key={it.id} it={it} />)}</ul>
            <a className="lf-all" href={birthdayPath(leaf.key)}>همهٔ {fa(leaf.total)} رویداد، زادروز و درگذشت این روز</a>
          </section>
        )}
      </div>
    </article>
  )
}

export function LeafWait() {
  return (
    <div className="lf-leaf is-wait" aria-busy="true" aria-label="در حال بارگذاری برگ امروز">
      <div className="lf-bind" aria-hidden="true"><i /><span>ایران · برگ روز</span><i /></div>
      <div className="lf-perf" aria-hidden="true" />
    </div>
  )
}
