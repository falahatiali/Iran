/* One instalment as the reader sees it, in three labelled layers: the passage (the source's own words), our editor's
 * note (if any), and the citation. The three are never run together. */
import type { Instalment, Series } from '../../lib/replay/engine'

export function InstalmentView({ series, item, headingLevel = 3 }: { series: Series; item: Instalment; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3'
  return (
    <article className="rp-item" aria-labelledby={`rp-${item.id}`}>
      <p className="rp-date">{item.dateLabel}</p>
      <H id={`rp-${item.id}`} className="rp-item-title">{item.title}</H>
      <blockquote className="rp-text" lang="fa">
        {item.text.split('\n').map((p, i) => <p key={i}>{p}</p>)}
      </blockquote>
      {item.note ? <p className="rp-note"><b>یادداشت ویراستار (از ما، نه از متن):</b> {item.note}</p> : null}
      <p className="rp-cite">منبع: {series.source.author}، {item.locator}، <a href={item.url} rel="noopener noreferrer" target="_blank">متن در گنجور</a></p>
    </article>
  )
}
