import { Link, createFileRoute } from '@tanstack/react-router'
import { getDynasty } from '../../server/api'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { RulerCard } from '../../components/RulerCard'
import { InterleavedTimeline } from '../../components/Timeline'
import { DynastyMap } from '../../components/DynastyMap'
import { Sources } from '../../components/Sources'
import { ContinueRoad } from '../../components/road/ContinueRoad'
import { HighlightTool } from '../../components/notebook/HighlightTool'
import { Reveal, PageTransition } from '../../components/Reveal'
import { Divider } from '../../components/Ornament'
import { eraNames, fa, range } from '../../lib/format'
import { SITE_URL, seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'
import { ERA_LINKS } from '../../data/library/eraLinks'
import { ogImage } from '../../lib/og/card'
import { FollowButton } from '../../components/following/FollowButton'
import { dynastyDescription } from '../../lib/pageDescriptions'
import { NardDoor } from '../../components/games/NardDoor'

/** Pages that already exist for this dynasty. Labels match those pages' titles. */
const DYNASTY_READING: Record<string, { href: string; label: string }[]> = {
  elam: [
    { href: '/civilizations/susa', label: 'شوش' },
    { href: '/civilizations/anshan', label: 'انشان' },
    { href: '/civilizations/chogha-zanbil', label: 'چغازنبیل' },
    { href: '/civilizations/haft-tepe', label: 'هفت‌تپه' },
  ],
  medes: [{ href: '/civilizations/hegmataneh', label: 'هگمتانه و مادها' }],
  achaemenids: [
    { href: '/cylinder', label: 'استوانهٔ کوروش' },
    { href: '/archives', label: 'بایگانی تخت‌جمشید' },
    { href: '/property', label: 'حقوق مالکیت' },
  ],
  parthians: [{ href: '/battle/carrhae', label: 'نبرد حران' }],
  qajars: [{ href: '/event/mashruteh', label: 'انقلاب مشروطه' }],
  pahlavis: [
    { href: '/event/28-mordad', label: '۲۸ مرداد ۱۳۳۲' },
    { href: '/event/jashn-2500', label: 'جشن‌های ۲۵۰۰ ساله' },
  ],
}

export const Route = createFileRoute('/dynasty/$slug')({
  loader: ({ params }) => getDynasty({ data: params.slug }),
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const path = `/dynasty/${params.slug}`
    const base = seo({ title: loaderData.dynasty.name, description: dynastyDescription(loaderData.dynasty, loaderData.rulers.length, loaderData.events.length), path, image: ogImage('dynasty', params.slug) })
    const { prev, next } = loaderData
    return {
      ...base,
      links: [
        ...base.links,
        ...(prev ? [{ rel: 'prev', href: `${SITE_URL}/dynasty/${prev.slug}` }] : []),
        ...(next ? [{ rel: 'next', href: `${SITE_URL}/dynasty/${next.slug}` }] : []),
      ],
      scripts: [ldScript([
        breadcrumbList([{ name: 'خانه', path: '/' }, { name: loaderData.dynasty.name, path }]),
        {
          '@type': 'Article',
          headline: loaderData.dynasty.name,
          description: loaderData.dynasty.summary,
          inLanguage: 'fa',
          url: `${SITE_URL}${path}`,
          image: `${SITE_URL}/media/cyrus-cylinder-daderot-cc0.jpg`,
          author: { '@type': 'Organization', name: 'تاریخ ایران', url: SITE_URL },
          publisher: { '@type': 'Organization', name: 'تاریخ ایران', url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.svg` } },
        },
      ])],
    }
  },
  component: DynastyPage,
})

function DynastyPage() {
  const { dynasty: d, rulers, events, sources, extent, prev, next, road } = Route.useLoaderData()
  return (
    <PageTransition>
      <header className="relative overflow-hidden girih-bg border-b border-gold/15">
        <div className="absolute inset-0" style={{ background: `radial-gradient(800px 400px at 70% 0%, ${d.accent}55, transparent 70%)` }} />
        <div className="relative mx-auto max-w-7xl px-4 py-14 md:py-20">
          <Breadcrumbs items={[{ label: eraNames[d.era], to: '/era/$slug', params: { slug: d.era } }, { label: d.name }]} />
          <p className="text-turquoise-soft">{eraNames[d.era]}</p>
          <h1 className="text-5xl md:text-7xl font-black mt-2 text-gilded leading-tight">{d.name}</h1>
          <p dir="ltr" className="text-right text-ivory/50 mt-2">{d.latin}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <span className="glass rounded-full px-4 py-1.5">⏳ {range(d.start, d.end)}</span>
            <span className="glass rounded-full px-4 py-1.5">🏛 پایتخت: {d.capital}</span>
            <span className="glass rounded-full px-4 py-1.5">👑 {fa(rulers.length)} فرمانروا</span>
            <span className="glass rounded-full px-4 py-1.5">📜 {fa(events.length)} رویداد</span>
          </div>
          <p className="read mt-6 max-w-3xl text-ivory/85 read-lede">{d.summary}</p>
          <div className="mt-6"><FollowButton kind="dynasty" slug={d.slug} name={d.name} /></div>
          {DYNASTY_READING[d.slug] && (
            <ul className="mt-6 flex flex-wrap gap-3">
              {DYNASTY_READING[d.slug].map((item) => (
                <li key={item.href}><a href={item.href} className="glass rounded-full px-5 py-2 min-h-11 inline-flex items-center hover:border-gold">{item.label}</a></li>
              ))}
            </ul>
          )}
          {d.slug === 'achaemenids' && (
            <p className="mt-6 flex flex-wrap gap-3">
              <Link to="/cylinder" className="glass rounded-full px-5 py-2 min-h-11 inline-flex items-center hover:border-gold">استوانهٔ کوروش</Link>
              <Link to="/archives" className="glass rounded-full px-5 py-2 min-h-11 inline-flex items-center hover:border-gold">بایگانی بارو و خزانه</Link>
            </p>
          )}
          {ERA_LINKS[d.slug] && (
            <section aria-label="این دوره در کتابخانه" className="mt-6">
              <p className="read text-sm text-ivory/70 max-w-3xl">{ERA_LINKS[d.slug].note}</p>
              <ul className="mt-3 flex flex-wrap gap-3">
                {ERA_LINKS[d.slug].links.map((l) => (
                  <li key={l.href}><a href={l.href} className="glass rounded-full px-5 py-2 min-h-11 inline-flex items-center hover:border-gold">{l.label}</a></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-14">
        {extent && (
          <Reveal className="grid lg:grid-cols-[2fr_1fr] gap-6 items-center">
            <DynastyMap extent={extent} accent={d.accent} name={d.name} />
            <div>
              <h2 className="text-2xl font-bold text-gold">گسترهٔ فرمانروایی</h2>
              <p className="read mt-3 text-ivory/75">طرح ساده‌شدهٔ قلمرو {d.name} در اوج گسترش. مرزهای دوران پیشامدرن سیال بودند؛ این نقشه تنها برای جهت‌یابی است.</p>
            </div>
          </Reveal>
        )}

        {d.slug === 'sasanians' && <Reveal><NardDoor /></Reveal>}

        <Divider />
        <h2 className="text-3xl font-black mb-8">{d.slug === 'islamic-republic' ? 'رهبران' : 'فرمانروایان'}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rulers.map((r, i) => <Reveal key={r.id} delay={(i % 3) * 0.08}><RulerCard r={r} accent={d.accent} index={i} /></Reveal>)}
        </div>

        <Divider />
        <h2 className="text-3xl font-black mb-2">گاه‌شمار</h2>
        <p className="text-ivory/55 mb-10">پادشاهان (طلایی) و رویدادها (رنگ دودمان) به ترتیب زمان؛ رویدادهای کلیدی پررنگ‌ترند.</p>
        <InterleavedTimeline rulers={rulers} events={events} accent={d.accent} />

        <ContinueRoad road={road} />
        <HighlightTool title={d.name} />
        <Sources sources={sources} />

        <nav aria-label="دودمان قبلی و بعدی" className="mt-16 grid sm:grid-cols-2 gap-4">
          {prev ? <Link to="/dynasty/$slug" params={{ slug: prev.slug }} className="glass rounded-2xl p-5 hover:border-gold transition-colors"><span className="text-xs text-ivory/50">→ دودمان پیشین</span><span className="block text-xl font-bold mt-1">{prev.name}</span></Link> : <span />}
          {next && <Link to="/dynasty/$slug" params={{ slug: next.slug }} className="glass rounded-2xl p-5 text-left hover:border-gold transition-colors"><span className="text-xs text-ivory/50">دودمان پسین ←</span><span className="block text-xl font-bold mt-1">{next.name}</span></Link>}
        </nav>
      </div>
    </PageTransition>
  )
}
