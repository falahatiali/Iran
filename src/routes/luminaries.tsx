import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { LuminaryPortrait } from '../components/luminaries/LuminaryPortrait'
import {
  CATEGORY_MAP,
  CERTAINTY_META,
  ERA_MAP,
  LUMINARIES,
  LUMINARY_CATEGORIES,
  LUMINARY_ERAS,
  getAllCitiesWithCounts,
  getBirthCitiesWithCounts,
  getContemporaries,
  type Luminary,
  type LuminaryCategory,
  type LuminaryEra,
} from '../data/luminaries'
import { fa } from '../lib/format'
import { seo } from '../lib/seo'
import { breadcrumbList, ldScript } from '../lib/structuredData'

interface LuminariesSearch {
  category?: string
  city?: string
  era?: string
  view?: 'grid' | 'timeline'
}

export const Route = createFileRoute('/luminaries')({
  validateSearch: (search: Record<string, unknown>): LuminariesSearch => ({
    category: typeof search.category === 'string' ? search.category : undefined,
    city: typeof search.city === 'string' ? search.city : undefined,
    era: typeof search.era === 'string' ? search.era : undefined,
    view: search.view === 'timeline' ? 'timeline' : undefined,
  }),
  head: () => ({
    ...seo({
      title: 'مشاهیر و دانشمندان ایران — از باستان تا امروز',
      description:
        'فهرست جامع ۴۰ دانشمند، شاعر، فیلسوف، مورخ و هنرمند تاریخ‌ساز ایران با تصویر، زندگینامه، فیلتر شهر و دسته، خط زمانی و کشف هم‌عصران.',
      path: '/luminaries',
    }),
    scripts: [
      ldScript([
        breadcrumbList([
          { name: 'خانه', path: '/' },
          { name: 'مشاهیر و دانشمندان ایران', path: '/luminaries' },
        ]),
      ]),
    ],
  }),
  component: LuminariesHubPage,
})

type SortMode = 'oldest' | 'newest' | 'alpha'

function formatYearSpan(lum: Luminary): string {
  const prefix = lum.dateCertainty === 'exact' ? '' : 'حدود '
  return `${prefix}${fa(lum.birthYear)} تا ${fa(lum.deathYear)} م.`
}

function LuminariesHubPage() {
  const initialSearch = Route.useSearch()

  const validInitialCat = LUMINARY_CATEGORIES.some((c) => c.id === initialSearch.category)
    ? (initialSearch.category as LuminaryCategory)
    : 'all'
  const validInitialEra = LUMINARY_ERAS.some((e) => e.id === initialSearch.era)
    ? (initialSearch.era as LuminaryEra)
    : 'all'

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | LuminaryCategory>(validInitialCat)
  const [city, setCity] = useState<string>(initialSearch.city ?? 'all')
  const [era, setEra] = useState<'all' | LuminaryEra>(validInitialEra)
  const [sortMode, setSortMode] = useState<SortMode>('oldest')
  const [viewMode, setViewMode] = useState<'grid' | 'timeline'>(initialSearch.view ?? 'grid')
  const [selectedTimelineSlug, setSelectedTimelineSlug] = useState<string>('ibn-sina')

  const birthCities = useMemo(() => getBirthCitiesWithCounts(), [])
  const allCities = useMemo(() => getAllCitiesWithCounts(), [])
  const topCityChips = useMemo(() => birthCities.slice(0, 12), [birthCities])

  const categoryCounts = useMemo(() => {
    const map = new Map<LuminaryCategory, number>()
    for (const l of LUMINARIES) map.set(l.category, (map.get(l.category) ?? 0) + 1)
    return map
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = LUMINARIES.filter((l) => {
      if (category !== 'all' && l.category !== category) return false
      if (era !== 'all' && l.era !== era) return false
      if (city !== 'all' && l.birthCity !== city && !l.citiesLived.includes(city)) return false
      if (q) {
        const hay = [
          l.name,
          l.fullName,
          l.enName,
          l.epithet,
          l.birthCity,
          ...l.citiesLived,
          ...l.disciplines,
          l.tagline,
          ...l.famousWorks.map((w) => w.title),
          ...l.achievements.map((a) => a.title),
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    const sorted = [...list]
    if (sortMode === 'oldest') sorted.sort((a, b) => a.birthYear - b.birthYear)
    else if (sortMode === 'newest') sorted.sort((a, b) => b.birthYear - a.birthYear)
    else sorted.sort((a, b) => a.name.localeCompare(b.name, 'fa'))
    return sorted
  }, [query, category, city, era, sortMode])

  const activeTimelineLum = useMemo(() => {
    return (
      filtered.find((l) => l.slug === selectedTimelineSlug) ??
      LUMINARIES.find((l) => l.slug === selectedTimelineSlug) ??
      filtered[0] ??
      LUMINARIES[0]
    )
  }, [filtered, selectedTimelineSlug])

  const activeContemporaries = useMemo(
    () => (activeTimelineLum ? getContemporaries(activeTimelineLum) : []),
    [activeTimelineLum],
  )
  const contemporarySlugSet = useMemo(
    () => new Set(activeContemporaries.map((c) => c.luminary.slug)),
    [activeContemporaries],
  )

  const minYear = 520
  const maxYear = 2025
  const totalSpan = maxYear - minYear

  const hasActiveFilters = query.trim() !== '' || category !== 'all' || city !== 'all' || era !== 'all'

  const resetFilters = () => {
    setQuery('')
    setCategory('all')
    setCity('all')
    setEra('all')
    setSortMode('oldest')
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      {/* HERO */}
      <header className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-turquoise/10 blur-3xl"
        />
        <div className="relative z-10">
          <p className="text-xs font-bold tracking-wide text-turquoise-soft">
            تالار مفاخر · از ایران باستان تا امروز
          </p>
          <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-5xl">
            مشاهیر و دانشمندان ایران
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
            از خوارزمی، ابوریحان بیرونی، ابن‌سینا، رازی و عمر خیام تا فردوسی، سعدی، حافظ، مولوی، کمال‌الدین بهزاد، امیرکبیر و مریم میرزاخانی؛ هر چهره با نگارهٔ مستند، زندگینامهٔ کامل، دستاوردها، آثار ماندگار، منابع معتبر و شبکهٔ هم‌عصرانش در صفحهٔ اختصاصی خود.
          </p>

          {/* STATS STRIP */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-gold/20 bg-night/55 px-4 py-3">
              <div className="text-2xl font-black text-gold-bright">{fa(LUMINARIES.length)}</div>
              <div className="mt-0.5 text-xs text-ivory/75">چهرهٔ تاریخ‌ساز</div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-night/55 px-4 py-3">
              <div className="text-2xl font-black text-turquoise-soft">{fa(LUMINARY_CATEGORIES.length)}</div>
              <div className="mt-0.5 text-xs text-ivory/75">حوزهٔ علم، ادب و هنر</div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-night/55 px-4 py-3">
              <div className="text-2xl font-black text-gold-bright">{fa(allCities.length)}</div>
              <div className="mt-0.5 text-xs text-ivory/75">شهر و خاستگاه فرهنگی</div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-night/55 px-4 py-3">
              <div className="text-2xl font-black text-turquoise-soft">+{fa(1450)} سال</div>
              <div className="mt-0.5 text-xs text-ivory/75">پیوستگی تاریخی (۵۳۱ تا ۲۰۱۷ م.)</div>
            </div>
          </div>
        </div>
      </header>

      {/* FILTER BAR & VIEW SWITCHER */}
      <section aria-label="فیلتر و جست‌وجوی مشاهیر" className="glass mt-6 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative flex-1">
            <label htmlFor="luminary-search" className="sr-only">
              جست‌وجو در نام، شهر، دستاورد یا اثر
            </label>
            <input
              id="luminary-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی نام، لقب، شهر، علم یا کتاب (مثلاً ابن‌سینا، شیراز، جبر، حافظ)..."
              className="w-full rounded-2xl border border-gold/25 bg-night/70 px-4 py-3 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold focus:outline-none"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="نمای نمایش مشاهیر"
              className="inline-flex rounded-2xl border border-gold/25 bg-night/60 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  viewMode === 'grid'
                    ? 'bg-gold text-night shadow'
                    : 'text-ivory/80 hover:text-gold-bright'
                }`}
              >
                نمای کارت‌ها
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'timeline'}
                onClick={() => setViewMode('timeline')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  viewMode === 'timeline'
                    ? 'bg-gold text-night shadow'
                    : 'text-ivory/80 hover:text-gold-bright'
                }`}
              >
                خط زمانی و هم‌عصران
              </button>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="فیلتر بر اساس حوزه">
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={category === 'all'}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              category === 'all'
                ? 'border-gold bg-gold text-night'
                : 'border-gold/25 bg-night/50 text-ivory/80 hover:border-gold/60'
            }`}
          >
            همهٔ حوزه‌ها ({fa(LUMINARIES.length)})
          </button>
          {LUMINARY_CATEGORIES.map((cat) => {
            const active = category === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={active}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-gold bg-gold text-night'
                    : 'border-gold/20 bg-night/50 text-ivory/80 hover:border-gold/60'
                }`}
              >
                {cat.label} ({fa(categoryCounts.get(cat.id) ?? 0)})
              </button>
            )
          })}
        </div>

        {/* City, Era & Sort Row */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="luminary-city-select" className="block text-[11px] font-bold text-ivory/70">
              فیلتر بر اساس شهر (زادگاه یا محل فعالیت)
            </label>
            <select
              id="luminary-city-select"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-gold/25 bg-night/75 px-3 py-2 text-xs font-bold text-ivory focus:border-gold focus:outline-none"
            >
              <option value="all">همهٔ شهرها ({fa(allCities.length)} شهر)</option>
              {allCities.map((c) => (
                <option key={c.city} value={c.city}>
                  {c.city} ({fa(c.count)} چهره)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="luminary-era-select" className="block text-[11px] font-bold text-ivory/70">
              دورهٔ تاریخی
            </label>
            <select
              id="luminary-era-select"
              value={era}
              onChange={(e) => setEra(e.target.value as 'all' | LuminaryEra)}
              className="mt-1.5 w-full rounded-xl border border-gold/25 bg-night/75 px-3 py-2 text-xs font-bold text-ivory focus:border-gold focus:outline-none"
            >
              <option value="all">همهٔ دوره‌های تاریخی</option>
              {LUMINARY_ERAS.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.label} ({e.span})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="luminary-sort-select" className="block text-[11px] font-bold text-ivory/70">
              مرتب‌سازی
            </label>
            <select
              id="luminary-sort-select"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="mt-1.5 w-full rounded-xl border border-gold/25 bg-night/75 px-3 py-2 text-xs font-bold text-ivory focus:border-gold focus:outline-none"
            >
              <option value="oldest">ترتیب زمانی (از کهن‌ترین تا معاصر)</option>
              <option value="newest">از معاصر به کهن‌ترین</option>
              <option value="alpha">مرتب‌سازی الفبایی (فارسی)</option>
            </select>
          </div>
        </div>

        {/* Quick City Chips */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-ivory/65">شهرهای شاخص:</span>
          {topCityChips.map((c) => {
            const active = city === c.city
            return (
              <button
                key={c.city}
                type="button"
                onClick={() => setCity(active ? 'all' : c.city)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'border-turquoise bg-turquoise/20 text-turquoise-soft'
                    : 'border-gold/15 bg-night/40 text-ivory/75 hover:border-gold/45 hover:text-gold-bright'
                }`}
              >
                {c.city} ({fa(c.count)})
              </button>
            )
          })}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mr-auto rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-1 text-[11px] font-bold text-rose-300 hover:bg-rose-500/20"
            >
              پاک کردن فیلترها
            </button>
          )}
        </div>

        <p className="mt-3 text-xs text-ivory/70">
          نمایش <strong className="text-gold-bright">{fa(filtered.length)}</strong> چهره از{' '}
          {fa(LUMINARIES.length)} مشاهیر و دانشمندان ایران
          {city !== 'all' ? ` · مرتبط با شهر «${city}»` : ''}
        </p>
      </section>

      {/* VIEW 1: GALLERY GRID */}
      {viewMode === 'grid' ? (
        <section aria-label="فهرست کارتی مشاهیر و دانشمندان" className="mt-6">
          {filtered.length === 0 ? (
            <div className="glass rounded-3xl p-10 text-center">
              <p className="text-base font-bold text-gold-bright">چهره‌ای با این فیلترها یافت نشد.</p>
              <p className="mt-2 text-xs text-ivory/70">
                فیلتر شهر، حوزه یا واژهٔ جست‌وجو را تغییر دهید تا دوباره همهٔ مشاهیر دیده شوند.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-gold px-4 py-2 text-xs font-bold text-night"
              >
                نمایش همهٔ ۴۰ چهره
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((lum) => {
                const cat = CATEGORY_MAP[lum.category]
                const cert = CERTAINTY_META[lum.dateCertainty]
                const contemporariesCount = getContemporaries(lum).length
                return (
                  <Link
                    key={lum.slug}
                    to="/luminary/$slug"
                    params={{ slug: lum.slug }}
                    className="group glass flex flex-col overflow-hidden rounded-3xl border border-gold/20 transition hover:-translate-y-1 hover:border-gold/55"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <LuminaryPortrait luminary={lum} className="h-full w-full" />
                      <div className="absolute right-3 top-3 flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md ${cat.badgeClass}`}
                        >
                          {cat.shortLabel}
                        </span>
                      </div>
                      <div className="absolute bottom-2.5 right-3 left-3 flex items-center justify-between gap-2 text-[11px]">
                        <span className="rounded-full border border-gold/30 bg-night/80 px-2.5 py-0.5 font-bold text-gold-bright backdrop-blur-md">
                          {lum.birthCity}
                        </span>
                        <span
                          title={cert.hint}
                          className="rounded-full border border-ivory/20 bg-night/80 px-2.5 py-0.5 font-medium text-ivory/90 backdrop-blur-md"
                        >
                          {formatYearSpan(lum)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <h2 className="text-lg font-black text-gold-bright transition group-hover:text-ivory">
                        {lum.name}
                      </h2>
                      <p className="mt-0.5 text-xs font-bold text-turquoise-soft">{lum.epithet}</p>
                      <p className="mt-2.5 line-clamp-3 text-xs leading-6 text-ivory/80">{lum.tagline}</p>

                      <div className="mt-3 flex flex-wrap gap-1">
                        {lum.disciplines.slice(0, 3).map((d) => (
                          <span
                            key={d}
                            className="rounded-md border border-gold/15 bg-night/45 px-2 py-0.5 text-[10px] text-ivory/75"
                          >
                            {d}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto flex items-center justify-between border-t border-gold/15 pt-3 text-[11px] text-ivory/70">
                        <span>{fa(contemporariesCount)} هم‌عصر ثبت‌شده</span>
                        <span className="font-bold text-gold-bright group-hover:underline">
                          زندگینامه کامل ←
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      ) : (
        /* VIEW 2: CHRONOLOGICAL LIFESPAN & CONTEMPORARIES TIMELINE */
        <section aria-label="خط زمانی و کشف هم‌عصران" className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Selected Luminary & Contemporaries Panel */}
          <aside className="glass h-fit rounded-3xl p-5 lg:sticky lg:top-20 lg:col-span-4">
            {activeTimelineLum && (
              <>
                <p className="text-xs font-bold text-turquoise-soft">کشف هم‌عصران تاریخی</p>
                <div className="mt-3 flex items-center gap-3">
                  <LuminaryPortrait
                    luminary={activeTimelineLum}
                    size="sm"
                    className="h-16 w-16 shrink-0 rounded-2xl border border-gold/35"
                  />
                  <div>
                    <h2 className="text-lg font-black text-gold-bright">{activeTimelineLum.name}</h2>
                    <p className="text-xs text-ivory/80">
                      {formatYearSpan(activeTimelineLum)} · {activeTimelineLum.birthCity}
                    </p>
                    <p className="mt-0.5 text-[11px] text-turquoise-soft">
                      {ERA_MAP[activeTimelineLum.era].label}
                    </p>
                  </div>
                </div>

                <Link
                  to="/luminary/$slug"
                  params={{ slug: activeTimelineLum.slug }}
                  className="mt-4 block w-full rounded-xl bg-gold px-4 py-2 text-center text-xs font-black text-night hover:bg-gold-bright"
                >
                  مشاهدهٔ صفحهٔ کامل {activeTimelineLum.name}
                </Link>

                <div className="mt-5 border-t border-gold/20 pt-4">
                  <h3 className="text-xs font-black text-ivory">
                    هم‌عصران {activeTimelineLum.name} ({fa(activeContemporaries.length)} نفر)
                  </h3>
                  {activeContemporaries.length === 0 ? (
                    <p className="mt-2 text-xs leading-6 text-ivory/65">
                      در میان چهره‌های ثبت‌شدهٔ این فهرست، فرد دیگری با بازهٔ زندگی هم‌پوشان با {activeTimelineLum.name} وجود ندارد.
                    </p>
                  ) : (
                    <ul className="mt-3 max-h-96 space-y-2 overflow-y-auto pl-1">
                      {activeContemporaries.map(({ luminary: other, overlapYears, overlapStart, overlapEnd }) => (
                        <li
                          key={other.slug}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-gold/20 bg-night/55 p-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedTimelineSlug(other.slug)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-right"
                          >
                            <LuminaryPortrait
                              luminary={other}
                              size="sm"
                              className="h-10 w-10 shrink-0 rounded-xl border border-gold/25"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-gold-bright">{other.name}</div>
                              <div className="text-[10px] text-ivory/70">
                                {fa(overlapStart)} تا {fa(overlapEnd)} م. ({fa(overlapYears)} سال هم‌عصر)
                              </div>
                            </div>
                          </button>
                          <Link
                            to="/luminary/$slug"
                            params={{ slug: other.slug }}
                            className="shrink-0 rounded-lg border border-gold/30 px-2 py-1 text-[10px] font-bold text-gold-bright hover:bg-gold hover:text-night"
                          >
                            صفحه
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </aside>

          {/* Lifespan Bars */}
          <div className="glass rounded-3xl p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-black text-gold-bright">
                  خط زمانی طول عمر از ۵۳۱ تا ۲۰۱۷ میلادی
                </h2>
                <p className="mt-1 text-xs text-ivory/75">
                  روی هر نام کلیک کنید تا همهٔ هم‌عصران او (دارای هم‌پوشانی سال‌های زندگی) به رنگ فیروزه‌ای روشن شوند.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-gold-bright">
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" /> انتخاب‌شده
                </span>
                <span className="inline-flex items-center gap-1.5 text-turquoise-soft">
                  <span className="h-2.5 w-2.5 rounded-full bg-turquoise" /> هم‌عصر
                </span>
              </div>
            </div>

            {/* Century Ruler */}
            <div className="mt-4 hidden grid-cols-6 border-b border-gold/20 pb-2 text-[10px] font-bold text-ivory/60 sm:grid" dir="ltr">
              <span>550 CE</span>
              <span>850 CE</span>
              <span>1150 CE</span>
              <span>1450 CE</span>
              <span>1750 CE</span>
              <span className="text-right">2020 CE</span>
            </div>

            <div className="mt-3 space-y-1.5">
              {[...filtered]
                .sort((a, b) => a.birthYear - b.birthYear)
                .map((lum) => {
                  const isSelected = activeTimelineLum?.slug === lum.slug
                  const isContemporary = contemporarySlugSet.has(lum.slug)
                  const leftPct = Math.max(0, ((lum.birthYear - minYear) / totalSpan) * 100)
                  const widthPct = Math.max(1.8, ((lum.deathYear - lum.birthYear) / totalSpan) * 100)
                  const cat = CATEGORY_MAP[lum.category]
                  return (
                    <button
                      key={lum.slug}
                      type="button"
                      onClick={() => setSelectedTimelineSlug(lum.slug)}
                      className={`flex w-full flex-col gap-1 rounded-xl border px-3 py-2 text-right transition sm:flex-row sm:items-center sm:gap-3 ${
                        isSelected
                          ? 'border-gold bg-gold/15'
                          : isContemporary
                            ? 'border-turquoise/50 bg-turquoise/10'
                            : 'border-gold/10 bg-night/40 hover:border-gold/35'
                      }`}
                    >
                      <div className="flex w-full shrink-0 items-center justify-between sm:w-48">
                        <span
                          className={`truncate text-xs font-bold ${
                            isSelected
                              ? 'text-gold-bright'
                              : isContemporary
                                ? 'text-turquoise-soft'
                                : 'text-ivory'
                          }`}
                        >
                          {lum.name}
                        </span>
                        <span className="text-[10px] text-ivory/60 sm:hidden">
                          {fa(lum.birthYear)}–{fa(lum.deathYear)}
                        </span>
                      </div>

                      <div className="relative h-3.5 flex-1 rounded-full bg-night/70" dir="ltr">
                        <div
                          className="absolute top-0.5 h-2.5 rounded-full transition-all"
                          style={{
                            left: `${leftPct}%`,
                            width: `${Math.min(100 - leftPct, widthPct)}%`,
                            backgroundColor: isSelected
                              ? '#F4D06F'
                              : isContemporary
                                ? '#2DD4BF'
                                : cat.accent,
                            opacity: isSelected || isContemporary ? 1 : 0.65,
                          }}
                        />
                      </div>

                      <span className="hidden w-28 shrink-0 text-left text-[10px] font-medium text-ivory/70 sm:block">
                        {fa(lum.birthYear)} تا {fa(lum.deathYear)} م.
                      </span>
                    </button>
                  )
                })}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
