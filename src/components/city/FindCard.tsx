import type { CityFind } from '../../data/cities/types'
import { FIND_TYPE_NAMES } from '../../data/cities/periods'
import { FIND_ICON } from '../../lib/city/icons'

/** One find, emerging from its layer: tap the card to read what the sources say and where. Works without JS (<details>). */
export function FindCard({ find }: { find: CityFind }) {
  return (
    <li className="dig-find-wrap" data-find={find.id}>
      <details className="dig-find" id={`find-${find.id}`}>
        <summary>
          <svg className="dig-find-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={FIND_ICON[find.type]} /></svg>
          <span className="dig-find-head">
            <small className="dig-find-type">{FIND_TYPE_NAMES[find.type]} · {find.when}</small>
            <b>{find.title}</b>
            {!find.verified && <span className="dig-pending">در حال بررسی</span>}
          </span>
          <span className="dig-find-more" aria-hidden="true">+</span>
        </summary>
        <div className="dig-find-body">
          <p>{find.summary}</p>
          {find.links && find.links.length > 0 && (
            <p className="dig-find-links">در همین سایت: {find.links.map((l, i) => <span key={l.href}>{i > 0 && '، '}<a href={l.href}>{l.label}</a></span>)}</p>
          )}
          <p className="dig-find-src-h">منبع</p>
          <ul className="dig-find-src">
            {find.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a></li>)}
          </ul>
        </div>
      </details>
    </li>
  )
}
