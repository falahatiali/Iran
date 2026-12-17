import { Link, createFileRoute, stripSearchParams, useNavigate, useRouterState } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Reveal } from '../components/Reveal'
import { DariusPrayerTeaser } from '../components/darius/DariusPrayer'
import { CivBanner } from '../components/civilizations/CivBanner'
import { FestivalsBanner } from '../components/festivals/FestivalsBanner'
import { DeyBanner } from '../components/dey1404/DeyBanner'
import { ShareLink } from '../components/ShareLink'
import { eraNames, fa, range } from '../lib/format'
import { normalize } from '../lib/search'
import { keepHashInView } from '../lib/hashAnchor'
import { seo } from '../lib/seo'
import { HOME_DEFAULTS, filterByQuery, hasNonDefaultSearch, homeSearchSchema, type HomeSearch } from '../lib/searchSchema'
import { useDraftQuery } from '../lib/useDraftQuery'
import { getOverview } from '../server/api'
import { DynastyRiver } from '../components/home/DynastyRiver'
import { FeaturedPicks } from '../components/home/FeaturedPicks'
import { DailySection } from '../components/daily/DailySection'
import { YourPath } from '../components/progress/YourPath'
import { PassportHint } from '../components/passport/PassportHint'
import { FollowCta } from '../components/follow/FollowCta'
import { getJourneys } from '../server/engageApi'
import { ExploreCatalog } from '../components/explore/ExploreCatalog'

export const Route = createFileRoute('/explore')({
  validateSearch: (search: Record<string, unknown>): HomeSearch => homeSearchSchema.parse(search),
  search: { middlewares: [stripSearchParams(HOME_DEFAULTS)] },
  loader: async () => {
    const [overview, journeys] = await Promise.all([getOverview(), getJourneys()])
    return { ...overview, journeys }
  },
  staleTime: Infinity,
  head: ({ match }) => ({
    ...seo({
      title: 'کاوش در تاریخ ایران',
      description: 'همهٔ درهای سایت در یک صفحه: دودمان‌ها و فرمانروایان به ترتیب زمان، رویدادها، کتابخانه، جشن‌ها، چیستان روز و سفرهای خواندن، همه با منبع.',
      path: '/explore',
      noindex: hasNonDefaultSearch({ ...HOME_DEFAULTS, ...match.search }, HOME_DEFAULTS),
    }),
  }),
  component: Explore,
})

function Explore() {
  const data = Route.useLoaderData()
  const { q = '' } = Route.useSearch()
  const navigate = useNavigate({ from: '/explore' })
  const [draft, setDraft] = useDraftQuery(q, (next) => {
    void navigate({ search: { q: next }, replace: true, resetScroll: false })
  })
  const [active, setActive] = useState(data.dynasties[0]?.slug ?? '')
  const navRef = useRef<HTMLDivElement>(null)
  // a link to a part of this page (`#dynasties` from the menu) stays on its target while the cards above fill in
  const hash = useRouterState({ select: (s) => s.location.hash })
  useEffect(() => (hash ? keepHashInView(hash) : undefined), [hash])

  const filtered = useMemo(() => {
    const n = normalize(q)
    if (!n) return data.dynasties
    return data.dynasties
      .map((d) => ({
        ...d,
        rulers: normalize(`${d.name} ${d.latin}`).includes(n)
          ? d.rulers
          : filterByQuery(d.rulers, q, (r) => `${r.name} ${r.latin}`),
      }))
      .filter((d) => d.rulers.length)
  }, [q, data])

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id.replace('d-', ''))), { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('[data-dyn]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [filtered])
  useEffect(() => {
    const nav = navRef.current
    const chip = nav?.querySelector<HTMLElement>(`[data-chip="${active}"]`)
    if (nav && chip) nav.scrollTo({ left: chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2, behavior: 'smooth' })
  }, [active])

  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pt-14 text-center">
        <p className="text-sm font-bold tracking-[0.2em] text-turquoise-soft">همهٔ سایت در یک صفحه</p>
        <h1 className="mt-2 text-4xl md:text-6xl font-black text-gilded leading-[1.3]">کاوش</h1>
        <p className="mx-auto mt-3 max-w-2xl text-ivory/70 leading-8">{fa(data.totals.dynasties)} دودمان، {fa(data.totals.rulers)} فرمانروا و {fa(data.totals.events)} رویداد، به ترتیب زمان؛ و هر بخش دیگر سایت.</p>
      </header>
      <ExploreCatalog />
      <DeyBanner />
      <DailySection />
      <YourPath journeys={data.journeys} />
      <PassportHint where="home" wrap="mx-auto max-w-7xl px-4 pt-8" />
      <section id="river" aria-labelledby="river-h" className="scroll-mt-20 mx-auto max-w-7xl px-4 pt-20">
        <Reveal>
          <p className="text-center text-sm font-bold tracking-[0.2em] text-turquoise-soft">پنج هزار سال در یک نگاه</p>
          <h2 id="river-h" className="mt-2 text-center text-3xl md:text-5xl font-black text-gilded leading-[1.4]">دودمان‌ها در گذر زمان</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-ivory/70 leading-8">هر نوار یک دودمان است و درازای آن، مدت فرمانروایی‌اش. نوارهای هم‌زمان روی هم چیده شده‌اند. نشانگر را روی نواری ببرید یا با کلیدهای جهت میان دودمان‌ها بروید.</p>
        </Reveal>
        <div className="mt-8"><DynastyRiver dynasties={data.dynasties} /></div>
      </section>

      <FeaturedPicks />
      <DariusPrayerTeaser />
      <CivBanner />
      <FestivalsBanner />
      <div className="mx-auto max-w-7xl px-4 pt-16"><FollowCta where="home" /></div>

      <section id="dynasties" aria-labelledby="all-h" className="scroll-mt-20 mx-auto max-w-7xl px-4 pt-20">
        <h2 id="all-h" className="text-center text-3xl md:text-4xl font-black">همهٔ دودمان‌ها و فرمانروایان</h2>
        <p className="mt-2 text-center text-sm text-ivory/60">{fa(data.totals.dynasties)} دودمان و {fa(data.totals.rulers)} فرمانروا، به ترتیب زمان. نام پادشاهی را جست‌وجو کنید.</p>
      </section>

      <div className="sticky top-16 z-30 mt-8 border-y border-gold/15 bg-night/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 flex items-center gap-3 py-2">
          <label className="shrink-0">
            <span className="sr-only">فیلتر پادشاهان</span>
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="فیلتر پادشاه…" className="w-32 md:w-48 rounded-full bg-ivory/5 border border-gold/25 px-4 py-1.5 text-sm outline-none focus:border-gold" />
          </label>
          <ShareLink label="رونوشت پیوند" />
          <div className="relative flex-1 min-w-0">
            <nav ref={navRef} aria-label="دودمان‌ها" className="flex gap-2 overflow-x-auto [scrollbar-width:none] scroll-smooth">
              {filtered.map((d) => (
                <a key={d.slug} data-chip={d.slug} href={`#d-${d.slug}`} aria-current={active === d.slug ? 'true' : undefined}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-2.5 text-sm transition-colors min-h-11 inline-flex items-center ${active === d.slug ? 'text-night' : 'text-ivory/70 hover:text-gold'}`}>
                  {active === d.slug && <motion.span layoutId="chip" className="absolute inset-0 rounded-full bg-gold" transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                  <span className="relative">{d.name}</span>
                </a>
              ))}
            </nav>
            <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-night/80 to-transparent" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-night/80 to-transparent" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-10">
        {filtered.length === 0 && <p className="text-center py-20 text-ivory/70">نتیجه‌ای برای «{q}» یافت نشد.</p>}
        {filtered.map((d, i) => (
          <section key={d.slug} id={`d-${d.slug}`} data-dyn aria-labelledby={`h-${d.slug}`} className="dyn-card scroll-mt-32 my-6 rounded-3xl border border-gold/15 bg-ivory/[.02] p-6 md:p-8" style={{ '--c': d.accent } as CSSProperties}>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
              <div>
                <p className="flex items-center gap-2 text-sm">
                  <span className="inline-flex size-7 items-center justify-center rounded-full bg-ivory/[.06] text-xs font-bold text-ivory/70">{fa(i + 1)}</span>
                  <Link to="/era/$slug" params={{ slug: d.era }} className="text-turquoise-soft hover:underline">{eraNames[d.era]}</Link>
                </p>
                <h2 id={`h-${d.slug}`} className="mt-3 text-3xl md:text-4xl font-black leading-[1.35]">{d.name}</h2>
                <p dir="ltr" className="text-right text-sm text-ivory/50 mt-1">{d.latin}</p>
                <p className="mt-3 text-xl font-bold text-gold-bright">{range(d.start, d.end)}</p>
                <p className="text-sm text-ivory/55">{fa(d.rulers.length)} فرمانروا · {fa(d.eventCount)} رویداد</p>
                <Link to="/dynasty/$slug" params={{ slug: d.slug }} className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-night hover:gap-4 transition-all min-h-11" style={{ background: `linear-gradient(90deg, #d9b45a, ${d.accent})` }}>
                  صفحهٔ کامل {d.name} <span aria-hidden="true">←</span>
                </Link>
              </div>
              <div className="min-w-0">
                <p className="read text-ivory/80">{d.summary}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {d.rulers.map((r) => (
                    <li key={r.id}>
                      <Link to="/king/$slug" params={{ slug: r.id }} className="group inline-flex flex-col rounded-xl border border-gold/20 bg-ivory/[.03] px-3.5 py-1.5 hover:border-gold hover:bg-gold/10 transition-colors">
                        <span className="text-sm font-medium group-hover:text-gold-bright">{r.name}</span>
                        <span className="text-[0.68rem] text-ivory/50">{range(r.start, r.end)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>
    </>
  )
}
