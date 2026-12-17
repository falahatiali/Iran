import { useEffect, useState } from 'react'
import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { FigureWhy, Near } from '../../../components/whoami/WhoamiPage'
import { KIND_LABEL, type Figure } from '../../../data/whoami/figures'
import { fa } from '../../../lib/format'
import { seo, SITE_URL } from '../../../lib/seo'
import { step } from '../../../lib/share/steps'
import { decodeAnswers, headline, parseName, resultOf, WHO_STORE, whoImagePath, whoPagePath } from '../../../lib/whoami/model'

/** The page behind a shared result: its link preview is the card. It shows the figure, the reasons with their
 * source, and invites the reader to take the test. One per result, so out of search and never prerendered. */
export const Route = createFileRoute('/whoami/r/$code')({
  validateSearch: parseName,
  loaderDeps: ({ search }) => search,
  loader: ({ params, deps }) => {
    if (!decodeAnswers(params.code)) throw notFound()
    return { code: params.code, name: deps.n ?? null }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { code, name } = loaderData
    const r = resultOf(decodeAnswers(code)!)
    return seo({
      title: headline(r.best.figure, name),
      description: `${r.best.figure.line} تو کدام چهرهٔ تاریخ ایرانی؟ دوازده پرسش کوتاه، با دلیل و منبع.`,
      path: whoPagePath(code, name), image: SITE_URL + whoImagePath(code, 'wide', name), noindex: true,
    })
  },
  component: function WhoamiResultPage() {
    const { code, name } = Route.useLoaderData()
    const r = resultOf(decodeAnswers(code)!)
    const fig = r.best.figure
    const [mine, setMine] = useState<Figure | null>(null)
    useEffect(() => {
      let kept: number[] | null = null
      try { kept = decodeAnswers(localStorage.getItem(WHO_STORE)) } catch { /* storage is off */ }
      if (kept) setMine(resultOf(kept).best.figure)
      step('whoami', 'result-open', { figure: fig.id, named: !!name, has_own: !!kept })
    }, [fig.id, name])
    return (
      <div className="wh-root wh-shared">
        <p className="wh-kicker">{name ? `نتیجهٔ ${name}` : 'نتیجهٔ یک دوست'}</p>
        <h1>{name ? headline(fig, name) : `دوستت به ${fig.name} نزدیک‌تر است`}</h1>
        <img className="wh-shared-img" src={whoImagePath(code, 'post', name)} alt={`${headline(fig, name)}. ${fig.line}`} width={1080} height={1350} decoding="async" />
        {mine && <p className="wh-mine" data-testid="whoami-mine">{mine.id === fig.id ? `تو هم به ${mine.name} نزدیک‌تری.` : `تو به ${mine.name} نزدیک‌تری.`}</p>}
        <Link to="/whoami" className="wh-btn is-primary" onClick={() => step('whoami', 'take-test', { has_own: !!mine })}>{mine ? 'دوباره آزمون بده' : 'تو کدام چهره‌ای؟ آزمون بده'}</Link>
        <section className="wh-box" aria-label={`دربارهٔ ${fig.name}`}>
          <p className="wh-badge" style={{ justifySelf: 'center' }}>{KIND_LABEL[fig.kind]} · {fa(r.best.percent)}٪ نزدیکی</p>
          <p className="wh-line" style={{ justifySelf: 'center' }}>{fig.line}</p>
          <FigureWhy match={r.best} lead="چرا این چهره؟" />
          <h3 className="wh-h3" style={{ textAlign: 'start' }}>دو چهرهٔ نزدیک دیگر</h3>
          <Near result={r} />
          <p className="wh-note" style={{ textAlign: 'start' }}><b>این یک سرگرمی است، نه داوری تاریخ.</b> هر دلیل، جمله‌ای از صفحهٔ همان چهره در سایت است.</p>
        </section>
      </div>
    )
  },
})
