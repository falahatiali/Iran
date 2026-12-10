/* The people of the site who bore the name: rulers, characters of the Shahnameh stories, notable Iranians. */
import type { PeopleNamed as People, PersonMatch } from '../../lib/names/types'
import { peopleCount } from '../../lib/names/types'
import { fa } from '../../lib/format'

function Person({ p }: { p: PersonMatch }) {
  return p.external ? (
    <a className="nm-person" href={p.href} target="_blank" rel="noopener noreferrer"><b>{p.name}</b><small>{p.note} · ویکی‌پدیا ↗</small></a>
  ) : (
    <a className="nm-person" href={p.href}><b>{p.name}</b><small>{p.note}</small></a>
  )
}

const GROUPS: { key: keyof People; title: string }[] = [
  { key: 'rulers', title: 'فرمانروایان این نام در گاه‌شمار سایت' },
  { key: 'shahnameh', title: 'در داستان‌های شاهنامهٔ سایت' },
  { key: 'notables', title: 'ایرانیان سرشناس هم‌نام' },
]

export function PeopleNamed({ people, name }: { people: People; name: string }) {
  if (!peopleCount(people)) return null
  return (
    <section className="bd-card" aria-labelledby="nm-people">
      <p className="bd-kicker" id="nm-people">هم‌نام‌های تو در تاریخ</p>
      <p className="bd-text">{fa(peopleCount(people))} نفر با نخستین نام «{name}» در داده‌های منبع‌دار سایت آمده‌اند.</p>
      {GROUPS.map(({ key, title }) => people[key].length > 0 && (
        <div key={key}>
          <h3 className="nm-sub">{title}</h3>
          <div className="nm-people">{people[key].map((p) => <Person key={`${p.href}|${p.name}`} p={p} />)}</div>
        </div>
      ))}
      {people.notables.length > 0 && <p className="rt-note">فهرست ایرانیان سرشناس از ویکی‌داده است، با مقالهٔ ویکی‌پدیای فارسی هر کس؛ پرآوازه‌ترها نخست. هم‌نامی به معنای پیوند خانوادگی نیست.</p>}
    </section>
  )
}
