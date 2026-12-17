import { useEffect } from 'react'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { VerseLines } from '../../../../../components/greeting/GreetingStudio'
import { POET_NAME } from '../../../../../data/greeting/verses'
import { tehranToday } from '../../../../../data/festivals/upcoming'
import { cardYear, greetingFrom, greetingImagePath, greetingLine, greetingPagePath, isOccasion, OCCASION_NAME, parseSearch } from '../../../../../lib/greeting/model'
import { seo, SITE_URL } from '../../../../../lib/seo'
import { step } from '../../../../../lib/share/steps'

/** today's year in Tehran, asked of the server so a card without ?y= reads the same in the preview and the page */
const fallbackYear = createServerFn({ method: 'GET' })
  .validator((o: string) => o)
  .handler(({ data }) => (isOccasion(data) ? cardYear(data, tehranToday(new Date())) : 0))

/** The page behind a shared card: its link preview is the card itself, names and all; it shows the card, says where
 * the verse comes from, and invites the reader to make their own or to answer. One per card, so out of search. */
export const Route = createFileRoute('/greeting/card/$occasion/$verse/$design')({
  validateSearch: parseSearch,
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }) => {
    if (!isOccasion(params.occasion)) throw notFound()
    const g = greetingFrom(params.occasion, params.verse, params.design, deps, deps.y ?? await fallbackYear({ data: params.occasion }))
    if (!g) throw notFound()
    return { g }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { g } = loaderData
    const head = g.to ? `${g.to} جان، ${greetingLine(g)}` : greetingLine(g)
    return seo({
      title: g.from ? `${head} (از طرف ${g.from})` : head,
      description: `«${g.verse.lines.join(' / ')}» ${POET_NAME[g.verse.poet]}، ${g.verse.where}. کارت تبریک ${OCCASION_NAME[g.occasion]}؛ تو هم کارت خودت را بساز.`,
      path: greetingPagePath(g),
      image: SITE_URL + greetingImagePath(g, 'wide'),
      noindex: true,
    })
  },
  component: function GreetingCardPage() {
    const { g } = Route.useLoaderData()
    useEffect(() => { step('yalda-card', 'card-open', { occasion: g.occasion, verse: g.verse.id, design: g.design, to: !!g.to, from: !!g.from }) }, [g])
    const head = g.to ? `${g.to} جان، ${greetingLine(g)}` : greetingLine(g)
    return (
      <div className="gr-cardpage">
        <p className="gr-kicker">{g.from ? `کارتی از طرف ${g.from}` : `کارت تبریک ${OCCASION_NAME[g.occasion]}`}</p>
        <h1>{head}</h1>
        <img className="gr-cardpage-img" src={greetingImagePath(g, 'post')} alt={`${head}. ${g.verse.lines.join(' / ')}`} width={1080} height={1350} decoding="async" />
        <div className="gr-actions">
          <Link to="/greeting/$occasion" params={{ occasion: g.occasion }} search={g.from ? { to: g.from } : {}} className="gr-btn is-primary"
            onClick={() => step('yalda-card', g.from ? 'reply' : 'make-own', { occasion: g.occasion })}>
            {g.from ? `با یک کارت به ${g.from} جواب بده` : 'کارت خودت را بساز'}
          </Link>
          {g.from && <Link to="/greeting/$occasion" params={{ occasion: g.occasion }} className="gr-btn" onClick={() => step('yalda-card', 'make-own', { occasion: g.occasion })}>کارت خودت را بساز</Link>}
        </div>
        <div className="gr-quote">
          <VerseLines verse={g.verse} />
          <p>
            {POET_NAME[g.verse.poet]}، {g.verse.where}. <a href={g.verse.href}>متن کامل و معنی را در کتابخانهٔ سایت بخوان</a>
            {' '}(متن از <a href={g.verse.source} target="_blank" rel="noopener noreferrer">گنجور</a>).
          </p>
        </div>
      </div>
    )
  },
})
