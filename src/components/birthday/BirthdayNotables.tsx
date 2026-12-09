/* «نامداران و رویدادهای این روز»: births and deaths of notable Iranians and events of Iran's history on this day, read
 * from Wikidata with each one's Persian Wikipedia article. Grouped, the most notable first; every line cites both. */
import type { BirthdayNotable, BirthdayNotables as Notables } from '../../lib/birthday/types'
import { fa } from '../../lib/format'

const GROUPS = [
  { key: 'events', title: 'رویدادهای تاریخ ایران' },
  { key: 'births', title: 'زادروز نامداران ایرانی' },
  { key: 'deaths', title: 'درگذشت نامداران ایرانی' },
] as const

const yearText = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)

function Item({ n }: { n: BirthdayNotable }) {
  return (
    <li className="bd-notable" data-kind={n.kind}>
      <span className="bd-notable-y">{yearText(n.y)}</span>
      <span className="bd-notable-body">
        <a className="bd-notable-name" href={n.href} target="_blank" rel="noopener noreferrer">{n.name}</a>
        {n.about && <span className="bd-notable-about">{n.about}</span>}
        <span className="bd-notable-src">
          {n.sources.map((s, i) => <a key={i} href={s.url} target="_blank" rel="noopener noreferrer">{s.title.split(':')[0]}</a>)}
        </span>
      </span>
    </li>
  )
}

export function BirthdayNotables({ notables }: { notables: Notables }) {
  const shown = notables.events.length + notables.births.length + notables.deaths.length
  if (!shown) return null
  return (
    <>
      <p className="bd-kicker">نامداران و رویدادهای این روز</p>
      <h3 className="bd-h3">{fa(notables.total)} زادروز، درگذشت و رویداد در چنین روزی</h3>
      {GROUPS.map(({ key, title }) => notables[key].length > 0 && (
        <div key={key} className="bd-notables-group">
          <h4 className="bd-h4">{title}</h4>
          <ol className="bd-notables-list">{notables[key].map((n) => <Item key={n.id} n={n} />)}</ol>
        </div>
      ))}
      <p className="bd-foot">
        از ویکی‌داده (CC0)، با مقالهٔ ویکی‌پدیای فارسی هر مورد؛ فقط تاریخ‌های دقیق تا روز، و هر مورد با دو تاریخ ناهمسان کنار گذاشته شده است.
        {notables.total > shown ? ` ${fa(shown)} مورد پرآوازه‌تر آمده است.` : ''}
      </p>
    </>
  )
}
