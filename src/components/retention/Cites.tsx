/* The sources under an entry, folded: the same look as the birthday page's. */
import type { Cited } from '../../lib/birthday/types'

export function Cites({ list, label = 'منبع' }: { list: Cited[]; label?: string }) {
  if (!list.length) return null
  return (
    <details className="bd-src">
      <summary>{label}</summary>
      <ul>{list.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}{s.at ? `، ${s.at}` : ''}</li>)}</ul>
    </details>
  )
}
