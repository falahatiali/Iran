/* /birthday/compare: two to five birthdays side by side, each with its day's sourced events, festival and twin. */
import { useNavigate } from '@tanstack/react-router'
import { birthdayPath } from '../../lib/birthday/share'
import { comparePath, type CompareColumn, type ComparePerson } from '../../lib/retention/compare'
import { fa } from '../../lib/format'
import { twinPath } from '../../lib/retention/twin'
import { BirthdayHero } from '../birthday/BirthdayHero'
import { CompareEditor } from './CompareEditor'
import { ShareLinks } from './ShareLinks'
import { Cites } from './Cites'
import '../birthday/birthday.css'
import './retention.css'

const yearLabel = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)
const MATCH = { exact: 'در چنین روزی', near: 'نزدیک‌ترین روزها', month: 'در همین ماه', none: '' } as const

function Column({ c, shared }: { c: CompareColumn; shared: boolean }) {
  return (
    <section className="bd-card rt-col" aria-label={c.name}>
      <p className="rt-col-name">{c.name}</p>
      <p className="bd-kicker">{c.labels.jalali} · {c.labels.gregorian}</p>
      {shared && <p className="rt-badge">هم‌زادروز با کسی در همین فهرست</p>}
      {c.festival && <p className="bd-text">🎉 هم‌روز با <a href={`/festivals/${c.festival.slug}`}>{c.festival.name}</a></p>}
      {c.twin && <p className="bd-text">هم‌زادروز با <a href={twinPath(c.key)}>{c.twin.name}</a></p>}
      {c.events.length > 0 && <p className="rt-teaser-lead">{MATCH[c.match]}</p>}
      <ul className="rt-col-events">
        {c.events.map((e) => (
          <li key={e.id}>
            <span className="bd-chip">{yearLabel(e.y)}</span> <a href={e.href}>{e.page}: {e.title}</a>
            <Cites list={e.sources} />
          </li>
        ))}
      </ul>
      <a className="bd-btn" href={birthdayPath(c.key)}>برگ کامل این روز</a>
    </section>
  )
}

export function ComparePage({ people, prefill, columns }: { people: ComparePerson[] | null; prefill: ComparePerson[]; columns: CompareColumn[] | null }) {
  const navigate = useNavigate()
  const go = (next: ComparePerson[]) => void navigate({ href: comparePath(next) })
  const keys = columns?.map((c) => c.key) ?? []
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <BirthdayHero title="تولدهای ما در تاریخ ایران" lead="زادروز خودت را کنار زادروز دوستان و خانواده‌ات بگذار؛ ببین هر روز در تاریخ ایران چه دیده، کدام جشن هم‌روزش است و چه کسی هم‌زادروز هر کدام است. پیوندش را بفرست تا آن‌ها هم ببینند." />
      <div className="bd-form-card"><CompareEditor key={comparePath(prefill)} initial={prefill} onCompare={go} /></div>
      {columns && people && (
        <>
          <div className="rt-compare" data-testid="compare-columns">
            {columns.map((c, i) => <Column key={i} c={c} shared={keys.filter((k) => k === c.key).length > 1} />)}
          </div>
          <section className="bd-card" aria-label="هم‌رسانی">
            <ShareLinks what="compare" path={comparePath(people)} title="تولدهای ما در تاریخ ایران" text={`تولدهای ما در تاریخ ایران: ${people.map((p) => p.name).join('، ')}. تو هم زادروزت را اضافه کن!`} />
          </section>
        </>
      )}
    </div>
  )
}
