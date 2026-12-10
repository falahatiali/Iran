/* /name: «نام تو در تاریخ». A search box, the answer for a name we do not hold (never an error), popular names and
 * every name of the dataset by its first letter, and how the list was made. */
import { Link } from '@tanstack/react-router'
import type { NameIndexItem } from '../../lib/names/match'
import type { UnknownName } from '../../lib/names/types'
import { peopleCount } from '../../lib/names/types'
import { POPULAR } from '../../lib/names/labels'
import { fa } from '../../lib/format'
import { NameSearch } from './NameSearch'
import { PeopleNamed } from './PeopleNamed'
import '../birthday/birthday.css'
import '../retention/retention.css'
import './names.css'

const NameChip = ({ n }: { n: NameIndexItem }) => (
  <Link className="nm-chip" to="/name/$slug" params={{ slug: n.slug }}>{n.name}{n.meaning && <small>{n.meaning}</small>}</Link>
)

function Unknown({ data }: { data: UnknownName }) {
  return (
    <section className="bd-card nm-unknown" aria-live="polite" aria-labelledby="nm-unknown">
      <h2 id="nm-unknown">این نام هنوز در فهرست ما نیست</h2>
      <p className="bd-text">«{data.q}» را در فهرست نام‌های ایرانی منبع‌دار سایت نیافتیم. این فهرست فقط نام‌هایی را دارد که ریشهٔ ایرانی‌شان در منبعی آمده است، و هر نامی با منبعش افزوده می‌شود.</p>
      {data.suggestions.length > 0 && (
        <>
          <h3 className="nm-sub">شاید منظورت یکی از این‌ها بود</h3>
          <div className="nm-chips">{data.suggestions.map((n) => <NameChip key={n.slug} n={n} />)}</div>
        </>
      )}
      {!peopleCount(data.people) && !data.suggestions.length && <p className="rt-note">نه نامی نزدیک به آن داریم و نه کسی با این نام در داده‌های سایت آمده است.</p>}
    </section>
  )
}

/** the dataset, grouped by first letter (the index is already in Persian alphabetical order) */
function byLetter(index: NameIndexItem[]) {
  const groups = new Map<string, NameIndexItem[]>()
  for (const n of index) {
    const l = n.name[0] === 'آ' ? 'ا' : n.name[0]
    groups.set(l, [...(groups.get(l) ?? []), n])
  }
  return [...groups]
}

export function NameHome({ index, unknown, q }: { index: NameIndexItem[]; unknown: UnknownName | null; q?: string }) {
  const popular = POPULAR.map((p) => index.find((n) => n.name === p)).filter((n) => !!n)
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <header className="bd-hero">
        <p className="bd-hero-kicker">نامی که سه هزار سال راه آمده</p>
        <h1>نام تو در تاریخ</h1>
        <p>نامت را بنویس تا ببینی چه معنایی دارد، از کدام زبان کهن ایرانی آمده، اگر در کتیبه‌ها و نوشته‌های پهلوی آمده به چه خطی نوشته می‌شد، کجای شاهنامه آمده و چه کسانی در تاریخ ایران همین نام را داشته‌اند. بی‌ثبت‌نام، و هر سطر با منبع.</p>
      </header>
      <div className="nm-stack">
        <section className="bd-form-card" aria-label="جست‌وجوی نام">
          <NameSearch index={index} initial={q ?? ''} key={q ?? ''} />
          <p className="nm-hint">{fa(index.length)} نام ایرانی، هر کدام با منبع</p>
        </section>
        {unknown && <Unknown data={unknown} />}
        {unknown && <PeopleNamed people={unknown.people} name={unknown.q} />}
        <section className="bd-card" aria-labelledby="nm-popular">
          <p className="bd-kicker" id="nm-popular">نام‌های پرآوازه</p>
          <div className="nm-chips">{popular.map((n) => <NameChip key={n.slug} n={n} />)}</div>
        </section>
        <section className="bd-card" aria-labelledby="nm-all">
          <p className="bd-kicker" id="nm-all">همهٔ نام‌ها</p>
          <div className="nm-letters">
            {byLetter(index).map(([letter, list]) => (
              <div key={letter} className="nm-letter">
                <b aria-hidden="true">{letter}</b>
                <ul aria-label={`نام‌هایی که با «${letter}» آغاز می‌شوند`}>
                  {list.map((n) => <li key={n.slug}><Link to="/name/$slug" params={{ slug: n.slug }}>{n.name}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
        <section className="bd-card" id="how" aria-labelledby="nm-how">
          <p className="bd-kicker" id="nm-how">این فهرست چگونه ساخته شده</p>
          <p className="bd-text">هر نام از مدخل فارسی ویکی‌واژهٔ انگلیسی آمده و آن‌جا که ویکی‌واژه چیزی نداشت، از ویکی‌پدیای انگلیسی؛ هر دو با پروانهٔ CC BY-SA. معنای فارسی برگردان ما از واژه‌های خود منبع است و آن واژه‌ها زیر معنا آمده‌اند. برنامهٔ ساخت داده بررسی می‌کند که این واژه‌ها به‌راستی در منبع آمده باشند؛ نامی که منبعش معنا یا ریشه‌ای نداشت، یا ریشه‌اش ایرانی نبود، کنار گذاشته شد.</p>
          <p className="bd-text">صورت میخی فقط برای نامی آمده که مدخل پارسی باستانش در ویکی‌واژه هست، یعنی در کتیبه‌ها دیده شده است؛ صورت پهلوی هم فقط آن‌جا که منبع نوشته است. بیت‌های شاهنامه عین متن گنجور است و از توضیح‌های ماشینیِ گنجور چیزی نیامده است.</p>
        </section>
      </div>
    </div>
  )
}
