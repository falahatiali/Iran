import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { LuminaryPortrait } from '../../components/luminaries/LuminaryPortrait'
import {
  CATEGORY_MAP,
  CERTAINTY_META,
  ERA_MAP,
  getContemporaries,
  getLuminaryBySlug,
  getLuminaryNeighbors,
  luminaryMetaDescription,
} from '../../data/luminaries'
import { dynasties } from '../../data/dynasties'
import { fa } from '../../lib/format'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/luminary/$slug')({
  loader: ({ params }) => {
    const luminary = getLuminaryBySlug(params.slug)
    if (!luminary) throw notFound()
    const contemporaries = getContemporaries(luminary)
    const neighbors = getLuminaryNeighbors(luminary.slug)
    const dynasty = luminary.dynastySlug
      ? dynasties.find((d) => d.slug === luminary.dynastySlug) ?? null
      : null
    return { luminary, contemporaries, neighbors, dynasty }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { luminary: l } = loaderData
    const path = `/luminary/${l.slug}`
    return {
      ...seo({
        title: `${l.name} (${l.epithet}) — مشاهیر و دانشمندان ایران`,
        description: luminaryMetaDescription(l),
        path,
      }),
      scripts: [
        ldScript([
          breadcrumbList([
            { name: 'خانه', path: '/' },
            { name: 'مشاهیر و دانشمندان ایران', path: '/luminaries' },
            { name: l.name, path },
          ]),
        ]),
      ],
    }
  },
  component: LuminaryProfilePage,
})

function LuminaryProfilePage() {
  const { luminary: l, contemporaries, neighbors, dynasty } = Route.useLoaderData()
  const cat = CATEGORY_MAP[l.category]
  const era = ERA_MAP[l.era]
  const cert = CERTAINTY_META[l.dateCertainty]

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      {/* BREADCRUMB */}
      <nav aria-label="مسیر صفحه" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-ivory/70">
        <Link to="/" className="hover:text-gold-bright">
          خانه
        </Link>
        <span>/</span>
        <Link to="/luminaries" className="hover:text-gold-bright">
          مشاهیر و دانشمندان ایران
        </Link>
        <span>/</span>
        <span className="font-bold text-gold-bright">{l.name}</span>
      </nav>

      {/* MUSEUM-GRADE HERO */}
      <header className="glass relative overflow-hidden rounded-3xl p-6 sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl"
          style={{ backgroundColor: `${cat.accent}18` }}
        />

        <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Portrait Column */}
          <figure className="lg:col-span-4">
            <LuminaryPortrait
              luminary={l}
              size="lg"
              priority
              className="aspect-[4/5] w-full rounded-3xl border border-gold/30 shadow-2xl"
            />
            {(l.imageCaption || l.imageCredit) && (
              <figcaption className="mt-2.5 text-center text-[11px] leading-5 text-ivory/65">
                {l.imageCaption && <div>{l.imageCaption}</div>}
                {l.imageCredit && (
                  <div className="mt-0.5 text-[10px] text-ivory/50">
                    منبع نگاره: {l.imageCredit}
                    {l.imageLicense ? ` (${l.imageLicense})` : ''}
                  </div>
                )}
              </figcaption>
            )}
          </figure>

          {/* Identity & Metadata Column */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/luminaries"
                search={{ category: l.category }}
                className={`rounded-full border px-3 py-1 text-xs font-bold transition hover:brightness-110 ${cat.badgeClass}`}
              >
                {cat.label}
              </Link>
              <span
                title={cert.hint}
                className={`rounded-full border px-3 py-1 text-xs font-bold ${cert.badgeClass}`}
              >
                {cert.label}
              </span>
              <span className="rounded-full border border-gold/25 bg-night/60 px-3 py-1 text-xs text-ivory/85">
                {era.label}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-black text-gold-bright sm:text-5xl">{l.name}</h1>
            <p className="mt-2 text-base font-bold text-turquoise-soft sm:text-lg">{l.epithet}</p>
            <p className="mt-1 text-xs text-ivory/65">
              نام کامل تاریخی: {l.fullName} · <span dir="ltr">{l.enName}</span>
            </p>

            <p className="mt-4 text-sm leading-8 text-ivory/90 sm:text-base">{l.tagline}</p>

            {/* Quick Facts Grid */}
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-gold/20 bg-night/55 p-3.5">
                <dt className="text-[11px] font-bold text-ivory/65">زادروز</dt>
                <dd className="mt-1 text-xs font-bold text-ivory">{l.birthDisplay}</dd>
              </div>
              <div className="rounded-2xl border border-gold/20 bg-night/55 p-3.5">
                <dt className="text-[11px] font-bold text-ivory/65">درگذشت</dt>
                <dd className="mt-1 text-xs font-bold text-ivory">{l.deathDisplay}</dd>
              </div>
              <div className="rounded-2xl border border-gold/20 bg-night/55 p-3.5">
                <dt className="text-[11px] font-bold text-ivory/65">زادگاه و شهرهای فعالیت</dt>
                <dd className="mt-1.5 flex flex-wrap gap-1.5">
                  {Array.from(new Set([l.birthCity, ...l.citiesLived])).map((cityName) => (
                    <Link
                      key={cityName}
                      to="/luminaries"
                      search={{ city: cityName }}
                      className="rounded-lg border border-gold/25 bg-night/70 px-2.5 py-0.5 text-[11px] font-bold text-gold-bright hover:border-gold"
                    >
                      {cityName}
                    </Link>
                  ))}
                </dd>
              </div>
              <div className="rounded-2xl border border-gold/20 bg-night/55 p-3.5">
                <dt className="text-[11px] font-bold text-ivory/65">دوره و دودمان هم‌زمان</dt>
                <dd className="mt-1 text-xs font-bold text-ivory">
                  {dynasty ? (
                    <Link
                      to="/dynasty/$slug"
                      params={{ slug: dynasty.slug }}
                      className="text-gold-bright underline-offset-4 hover:underline"
                    >
                      {dynasty.name} ←
                    </Link>
                  ) : (
                    era.label
                  )}
                </dd>
              </div>
            </dl>

            {/* Disciplines */}
            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-ivory/65">حوزه‌های فعالیت:</span>
              {l.disciplines.map((d) => (
                <span
                  key={d}
                  className="rounded-full border border-gold/20 bg-night/50 px-3 py-1 text-xs text-ivory/85"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* FAMOUS QUOTE */}
      {l.famousQuote && (
        <blockquote className="glass mt-6 rounded-3xl border-r-4 border-r-gold p-6 sm:p-8">
          <p className="text-lg font-black leading-9 text-gold-bright sm:text-xl">
            «{l.famousQuote.text}»
          </p>
          <footer className="mt-2 text-xs text-ivory/70">— {l.famousQuote.source}</footer>
        </blockquote>
      )}

      {/* STRUCTURED BIOGRAPHY */}
      <section aria-label="زندگینامه" className="glass mt-6 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-black text-gold-bright">زندگینامه و سرگذشت علمی</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <article className="rounded-2xl border border-gold/15 bg-night/45 p-5">
            <h3 className="text-sm font-black text-turquoise-soft">۱. پیشینه و آغاز راه</h3>
            <p className="mt-2.5 text-sm leading-8 text-ivory/85">{l.biography.earlyLife}</p>
          </article>
          <article className="rounded-2xl border border-gold/15 bg-night/45 p-5">
            <h3 className="text-sm font-black text-turquoise-soft">۲. مسیر علمی و سفرها</h3>
            <p className="mt-2.5 text-sm leading-8 text-ivory/85">{l.biography.careerAndJourneys}</p>
          </article>
          <article className="rounded-2xl border border-gold/15 bg-night/45 p-5">
            <h3 className="text-sm font-black text-turquoise-soft">۳. نقاط عطف و شاهکارها</h3>
            <p className="mt-2.5 text-sm leading-8 text-ivory/85">{l.biography.turningPoints}</p>
          </article>
          <article className="rounded-2xl border border-gold/15 bg-night/45 p-5">
            <h3 className="text-sm font-black text-turquoise-soft">۴. میراث جهانی</h3>
            <p className="mt-2.5 text-sm leading-8 text-ivory/85">{l.biography.globalLegacy}</p>
          </article>
        </div>
      </section>

      {/* ACHIEVEMENTS & FAMOUS WORKS */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <section aria-label="دستاوردهای کلیدی" className="glass rounded-3xl p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-2xl font-black text-gold-bright">دستاوردهای ماندگار</h2>
          <ol className="mt-5 space-y-3.5">
            {l.achievements.map((ach, idx) => (
              <li key={ach.title} className="rounded-2xl border border-gold/20 bg-night/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-ivory">
                    <span className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gold/20 text-xs font-black text-gold-bright">
                      {fa(idx + 1)}
                    </span>
                    {ach.title}
                  </h3>
                  {ach.year && (
                    <span className="rounded-full border border-gold/25 bg-night/70 px-2.5 py-0.5 text-[11px] font-bold text-gold-bright">
                      {ach.year}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-7 text-ivory/80 sm:text-sm">{ach.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label="آثار و آفرینش‌های شاخص" className="glass rounded-3xl p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-2xl font-black text-gold-bright">آثار شاخص</h2>
          <ul className="mt-5 space-y-3">
            {l.famousWorks.map((work) => (
              <li key={work.title} className="rounded-2xl border border-gold/15 bg-night/50 p-4">
                <div className="text-sm font-black text-gold-bright">{work.title}</div>
                <p className="mt-1 text-xs leading-6 text-ivory/80">{work.note}</p>
              </li>
            ))}
          </ul>

          {l.relatedRoutes && l.relatedRoutes.length > 0 && (
            <div className="mt-6 border-t border-gold/20 pt-5">
              <h3 className="text-sm font-black text-turquoise-soft">در بخش‌های دیگر سایت</h3>
              <div className="mt-3 flex flex-col gap-2">
                {l.relatedRoutes.map((r) => (
                  <Link
                    key={r.path}
                    to={r.path}
                    className="flex items-center justify-between rounded-xl border border-gold/25 bg-night/60 px-4 py-2.5 text-xs font-bold text-gold-bright transition hover:border-gold hover:bg-gold/10"
                  >
                    <span>{r.label}</span>
                    <span>←</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* CONTEMPORARIES */}
      <section aria-label="هم‌عصران تاریخی" className="glass mt-6 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black text-gold-bright">
              هم‌عصران {l.name} ({fa(contemporaries.length)} نفر)
            </h2>
            <p className="mt-1 text-xs text-ivory/75">
              دانشمندان، شاعران و بزرگان دیگری از ایران که سال‌های زندگی آنان با {l.name} هم‌پوشانی داشته است.
            </p>
          </div>
          <Link
            to="/luminaries"
            search={{ view: 'timeline' }}
            className="rounded-xl border border-gold/35 bg-night/60 px-3.5 py-2 text-xs font-bold text-gold-bright hover:border-gold"
          >
            مشاهده روی خط زمانی ←
          </Link>
        </div>

        {contemporaries.length === 0 ? (
          <p className="mt-4 text-xs text-ivory/70">
            در میان ۴۰ چهرهٔ فعلی این مجموعه، هم‌پوشانی مستقیمی با بازهٔ زندگی {l.name} ثبت نشده است.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {contemporaries.map(({ luminary: other, overlapStart, overlapEnd, overlapYears }) => (
              <Link
                key={other.slug}
                to="/luminary/$slug"
                params={{ slug: other.slug }}
                className="group flex items-center gap-3 rounded-2xl border border-gold/20 bg-night/50 p-3 transition hover:border-gold/55"
              >
                <LuminaryPortrait
                  luminary={other}
                  size="sm"
                  className="h-14 w-14 shrink-0 rounded-xl border border-gold/25"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-black text-gold-bright group-hover:text-ivory">
                    {other.name}
                  </div>
                  <div className="text-[11px] text-turquoise-soft">
                    {fa(overlapYears)} سال هم‌عصر ({fa(overlapStart)} تا {fa(overlapEnd)} م.)
                  </div>
                  <div className="mt-0.5 text-[10px] text-ivory/65">
                    {other.birthCity} · {CATEGORY_MAP[other.category].shortLabel}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* THREE-LAYER FRAMING: EVIDENCE, PHILOSOPHY, TODAY */}
      <section aria-label="شواهد تاریخی، خوانش فکری و معنای امروز" className="glass mt-6 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-black text-gold-bright">از نگاه شواهد، اندیشه و امروز</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/20 p-5">
            <span className="inline-block rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
              شواهد تاریخی
            </span>
            <p className="mt-3 text-xs leading-7 text-ivory/85 sm:text-sm">{l.framing.historicalEvidence}</p>
          </div>
          <div className="rounded-2xl border border-purple-400/25 bg-purple-950/20 p-5">
            <span className="inline-block rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-bold text-purple-300">
              خوانش فکری
            </span>
            <p className="mt-3 text-xs leading-7 text-ivory/85 sm:text-sm">{l.framing.philosophicalReading}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/25 bg-amber-950/20 p-5">
            <span className="inline-block rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
              معنای امروز
            </span>
            <p className="mt-3 text-xs leading-7 text-ivory/85 sm:text-sm">{l.framing.todayMeaning}</p>
          </div>
        </div>
      </section>

      {/* SOURCES */}
      <section aria-label="منابع و پژوهش‌های معتبر" className="glass mt-6 rounded-3xl p-6 sm:p-7">
        <h2 className="text-lg font-black text-gold-bright">منابع و مآخذ معتبر</h2>
        <ul className="mt-3 list-inside list-disc space-y-1.5 text-xs leading-6 text-ivory/80">
          {l.sources.map((src) => (
            <li key={src}>{src}</li>
          ))}
        </ul>
      </section>

      {/* PREV / NEXT CHRONOLOGICAL NAVIGATION */}
      <nav aria-label="جابه‌جایی میان مشاهیر" className="mt-6 grid gap-3 sm:grid-cols-3">
        {neighbors.prev ? (
          <Link
            to="/luminary/$slug"
            params={{ slug: neighbors.prev.slug }}
            className="glass rounded-2xl border border-gold/20 p-4 text-right transition hover:border-gold/55"
          >
            <div className="text-[11px] text-ivory/60">چهرهٔ پیشین در خط زمان</div>
            <div className="mt-1 text-sm font-black text-gold-bright">→ {neighbors.prev.name}</div>
            <div className="text-[11px] text-ivory/65">{fa(neighbors.prev.birthYear)} م.</div>
          </Link>
        ) : (
          <div />
        )}

        <Link
          to="/luminaries"
          className="glass flex items-center justify-center rounded-2xl border border-gold/30 p-4 text-center text-sm font-black text-gold-bright transition hover:bg-gold hover:text-night"
        >
          بازگشت به همهٔ ۴۰ مشاهیر ایران
        </Link>

        {neighbors.next ? (
          <Link
            to="/luminary/$slug"
            params={{ slug: neighbors.next.slug }}
            className="glass rounded-2xl border border-gold/20 p-4 text-left transition hover:border-gold/55"
          >
            <div className="text-[11px] text-ivory/60">چهرهٔ بعدی در خط زمان</div>
            <div className="mt-1 text-sm font-black text-gold-bright">{neighbors.next.name} ←</div>
            <div className="text-[11px] text-ivory/65">{fa(neighbors.next.birthYear)} م.</div>
          </Link>
        ) : (
          <div />
        )}
      </nav>
    </main>
  )
}
