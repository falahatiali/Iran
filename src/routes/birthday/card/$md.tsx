import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { cleanName } from '../../../lib/birthday/cardName'
import { cardImagePath, cardPagePath } from '../../../lib/birthday/cardLinks'
import { dayCardText } from '../../../lib/birthday/cardText'
import { parseKey } from '../../../lib/birthday/date'
import { birthdayPath } from '../../../lib/birthday/share'
import { seo, SITE_URL } from '../../../lib/seo'
import { getBirthdayDay } from '../../../server/birthdayApi'
import '../../../components/birthday/birthday.css'

/** The page behind a shared card: its link preview is the card itself (the X size), name and all, and it leads to
 * the day's page and to the reader's own. One per day and name, so it stays out of search. */
export const Route = createFileRoute('/birthday/card/$md')({
  validateSearch: (s: Record<string, unknown>): { n?: string } => {
    const n = cleanName(s.n)
    return n ? { n } : {}
  },
  loaderDeps: ({ search }) => ({ n: search.n ?? null }),
  loader: async ({ params, deps }) => {
    const md = parseKey(params.md)
    if (!md) throw notFound()
    const day = await getBirthdayDay({ data: { birthday: { calendar: 'jalali', ...md } } })
    if (!day) throw notFound()
    return { day, name: deps.n, text: dayCardText(day, deps.n) }
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const { day, name, text } = loaderData
    const who = name ? `${name}: ` : ''
    return seo({
      title: `${who}${text.big}`,
      description: `${text.lines.join('؛ ')}. شناسنامهٔ تاریخی روز ${day.labels.jalali} در تاریخ ایران؛ روز خودت را هم ببین.`,
      path: cardPagePath(params.md, name),
      image: SITE_URL + cardImagePath(params.md, 'x', name),
      noindex: true,
    })
  },
  component: function BirthdayCardPage() {
    const { day, name, text } = Route.useLoaderData()
    const key = day.birthday.key
    return (
      <div className="bd-root bd-cardpage">
        <div className="bd-sky" aria-hidden="true" />
        <p className="bd-kicker">{name ? `شناسنامهٔ تاریخی روز ${name}` : 'شناسنامهٔ تاریخی روز'}</p>
        <h1 className="bd-title">{text.big}</h1>
        <img className="bd-cardpage-img" src={cardImagePath(key, 'post', name)} alt={[text.big, ...text.lines].join('، ')} width={1080} height={1350} decoding="async" />
        <div className="bd-share-btns">
          <Link to="/birthday" className="bd-btn is-primary">شناسنامهٔ روز خودت را ببین</Link>
          <Link to="/birthday/$md" params={{ md: key }} className="bd-btn">برگ {day.labels.jalali}</Link>
        </div>
        <p className="bd-note"><a href={birthdayPath(key)}>{day.labels.jalali}</a> در تاریخ ایران: نامداران و رویدادهای همین روز، با منبع.</p>
      </div>
    )
  },
})
