import { Link, createFileRoute, stripSearchParams, useNavigate } from '@tanstack/react-router'
import { motion, useScroll, useTransform } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { Shamseh } from '../components/Ornament'
import { Reveal } from '../components/Reveal'
import { DariusPrayerTeaser } from '../components/darius/DariusPrayer'
import { CivBanner } from '../components/civilizations/CivBanner'
import { FestivalsBanner } from '../components/festivals/FestivalsBanner'
import { DeyBanner } from '../components/dey1404/DeyBanner'
import { ShareLink } from '../components/ShareLink'
import { eraNames, fa, range } from '../lib/format'
import { normalize } from '../lib/search'
import { seo, websiteJsonLd } from '../lib/seo'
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

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): HomeSearch => homeSearchSchema.parse(search),
  search: { middlewares: [stripSearchParams(HOME_DEFAULTS)] },
  loader: async () => {
    const [overview, journeys] = await Promise.all([getOverview(), getJourneys()])
    return { ...overview, journeys }
  },
  staleTime: Infinity,
  head: ({ match }) => ({
    ...seo({
      title: 'تاریخ ایران',
      description: 'تاریخ ایران از ایلام و هخامنشیان تا امروز: همهٔ دودمان‌ها و پادشاهان به ترتیب زمانی، با رود دودمان‌ها، رویدادها، شجره‌نامه و منابع.',
      noindex: hasNonDefaultSearch({ ...HOME_DEFAULTS, ...match.search }, HOME_DEFAULTS),
    }),
    scripts: [websiteJsonLd()],
  }),
  component: Home,
})

function Hero({ totals }: { totals: { dynasties: number; rulers: number; events: number } }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], ['0%', '40%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['0%', '-20%'])
  const op = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  return (
    <section ref={ref} className="relative min-h-[92vh] flex items-center justify-center overflow-hidden girih-bg" aria-labelledby="hero-h">
      <motion.div style={{ y: y1 }} className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden px-8">
        <Shamseh className="max-w-full max-h-full w-[min(120vmin,95vw)] h-[min(120vmin,95vh)] opacity-25" spin />
      </motion.div>
      <motion.div style={{ y: y2 }} className="absolute -bottom-20 inset-x-0 h-72 bg-gradient-to-t from-night via-night/80 to-transparent" />
      <motion.div style={{ opacity: op }} className="relative z-10 text-center px-4 max-w-4xl">
        {/* the entrance runs in CSS (`.hero-*` in app.css) from the first paint, not after hydration */}
        <p className="hero-kicker text-turquoise-soft text-sm md:text-base tracking-[0.25em]">از شوش تا تهران · پنج هزار سال</p>
        <h1 id="hero-h" className="hero-in text-[length:var(--text-display)] font-black leading-[1.15] mt-4 text-gilded" style={{ '--hero-y': '40px', '--hero-delay': '.1s', '--hero-dur': '1.1s' } as CSSProperties}>تاریخ ایران</h1>
        <p className="hero-in mt-6 text-lg md:text-xl leading-9 text-ivory/80" style={{ '--hero-delay': '.3s' } as CSSProperties}>
          روایت دودمان‌ها و فرمانروایانی که این سرزمین را ساختند — به ترتیب زمان، با رویدادها، شجره‌نامه‌ها و منابع.
        </p>
        <dl className="hero-in mt-10 grid grid-cols-3 gap-3 max-w-lg mx-auto" style={{ '--hero-y': '20px', '--hero-delay': '.5s', '--hero-dur': '.6s' } as CSSProperties}>
          {[['دودمان و دوره', totals.dynasties], ['فرمانروا', totals.rulers], ['رویداد', totals.events]].map(([l, n]) => (
            <div key={l} className="glass rounded-2xl py-4"><dt className="text-xs text-ivory/60">{l}</dt><dd className="text-3xl font-black text-gold-bright">{fa(n)}</dd></div>
          ))}
        </dl>
        <div className="hero-in mt-10 flex flex-wrap justify-center gap-3" style={{ '--hero-delay': '.7s', '--hero-dur': '.6s' } as CSSProperties}>
          <a href="#river" className="rounded-full bg-gradient-to-l from-gold to-[#b8862f] text-night font-bold px-8 py-3 min-h-12 inline-flex items-center gap-2 text-lg hover:shadow-[0_0_30px_#d9b45a80] transition-shadow">سفر در زمان <span aria-hidden="true">↓</span></a>
          <Link to="/king/$slug" params={{ slug: 'cyrus-ii' }} className="glass rounded-full px-7 py-3 min-h-12 inline-flex items-center hover:border-gold">کوروش بزرگ</Link>
          <Link to="/timeline" className="glass rounded-full px-7 py-3 min-h-12 inline-flex items-center hover:border-gold">گاه‌شمار سراسری</Link>
        </div>
        <p className="hero-in mt-6 text-sm text-ivory/60" style={{ '--hero-delay': '.85s', '--hero-dur': '.6s' } as CSSProperties}>
          هر ادعا با منبع؛ روایت تاریخی، تفسیر و معنای امروز جدا از هم.
          {' '}<Link to="/start" className="text-gold underline underline-offset-4 hover:text-gold-bright">تازه‌وارد هستید؟ از اینجا شروع کنید</Link>
        </p>
      </motion.div>
      <span aria-hidden="true" className="hero-bob absolute bottom-8 text-gold/60 text-2xl">⌄</span>
    </section>
  )
}

function Home() {
  const data = Route.useLoaderData()
  const { q = '' } = Route.useSearch()
  const navigate = useNavigate({ from: '/' })
  const [draft, setDraft] = useDraftQuery(q, (next) => {
    void navigate({ search: { q: next }, replace: true, resetScroll: false })
  })
  const [active, setActive] = useState(data.dynasties[0]?.slug ?? '')
  const navRef = useRef<HTMLDivElement>(null)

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
      <Hero totals={data.totals} />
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

      <section aria-labelledby="all-h" className="mx-auto max-w-7xl px-4 pt-20">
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
