import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  SYNC_ERA_LABELS,
  SYNC_MOMENTS,
  type SyncEraGroup,
  type SyncMoment,
} from '../data/sync'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/sync')({
  head: () =>
    seo({
      title: 'تاریخ ایران کنار تاریخ جهان: هم‌زمانی ۲۶۰۰ سالهٔ تمدن‌ها',
      description: 'تاریخ ایران کنار تاریخ جهان در ۲۶۰۰ سال: با اسلایدر زمانی و انتخاب چهره‌ها ببینید هم‌زمان با کوروش، ابن‌سینا، حافظ و شاه عباس در دنیا چه می‌گذشت.',
      path: '/sync',
    }),
  component: GlobalSyncPage,
})

const CERTAINTY_META: Record<SyncMoment['dateCertainty'], { label: string; cls: string }> = {
  exact: { label: 'تاریخ مستند', cls: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300' },
  approximate: { label: 'تاریخ تقریبی', cls: 'border-amber-400/40 bg-amber-500/10 text-amber-200' },
  disputed: { label: 'مورد اختلاف', cls: 'border-rose-400/40 bg-rose-500/10 text-rose-200' },
}

function GlobalSyncPage() {
  const [mode, setMode] = useState<'timeline' | 'figures'>('timeline')
  const [eraFilter, setEraFilter] = useState<'all' | SyncEraGroup>('all')
  const [selectedIndex, setSelectedIndex] = useState<number>(0)

  const filteredMoments = useMemo(
    () => (eraFilter === 'all' ? SYNC_MOMENTS : SYNC_MOMENTS.filter((m) => m.eraGroup === eraFilter)),
    [eraFilter],
  )

  const safeIndex = Math.min(selectedIndex, Math.max(0, filteredMoments.length - 1))
  const current = filteredMoments[safeIndex] ?? SYNC_MOMENTS[0]

  const featuredFigures = useMemo(
    () => SYNC_MOMENTS.filter((m) => Boolean(m.featuredFigure)),
    [],
  )

  const jumpToMomentById = (id: string) => {
    setEraFilter('all')
    const idx = SYNC_MOMENTS.findIndex((m) => m.id === id)
    if (idx >= 0) setSelectedIndex(idx)
  }

  const certainty = CERTAINTY_META[current.dateCertainty]

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      {/* Hero */}
      <section className="rounded-3xl border border-gold/25 bg-gradient-to-br from-slate-950/90 via-indigo-950/60 to-slate-950/90 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
            هم‌زمان‌ساز تاریخ جهان • ۲۴ ایستگاه کلیدی در ۲۶۰۰ سال
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              data-testid="sync-mode-timeline"
              onClick={() => setMode('timeline')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                mode === 'timeline'
                  ? 'border-gold bg-gold/20 text-amber-100'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-gold/40'
              }`}
            >
              اسلایدر زمانی
            </button>
            <button
              type="button"
              data-testid="sync-mode-figures"
              onClick={() => setMode('figures')}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                mode === 'figures'
                  ? 'border-turquoise bg-turquoise/20 text-teal-100'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-turquoise/40'
              }`}
            >
              انتخاب چهره یا رویداد
            </button>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-black tracking-tight text-amber-50 sm:text-4xl">
          تاریخ ایران کنار تاریخ جهان
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
          هر سال، شاه یا دانشمند ایرانی را انتخاب کنید و هم‌زمان ببینید در همان لحظه در مدیترانه و اروپا، چین و شرق آسیا، هند و قارهٔ آمریکا و آفریقا چه می‌گذشته است.
        </p>

        {/* Mode 1: Chronology Slider + Era Presets */}
        {mode === 'timeline' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'ancient', 'classical', 'medieval', 'early-modern', 'modern'] as const).map((era) => (
                <button
                  key={era}
                  type="button"
                  data-testid={`sync-era-${era}`}
                  onClick={() => {
                    setEraFilter(era)
                    setSelectedIndex(0)
                  }}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    eraFilter === era
                      ? 'border-gold bg-gold/20 text-amber-100'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-gold/40'
                  }`}
                >
                  {SYNC_ERA_LABELS[era]}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-gold">
                  ایستگاه {safeIndex + 1} از {filteredMoments.length}: {current.yearLabel}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="sync-prev-btn"
                    disabled={safeIndex <= 0}
                    onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-gold/40 disabled:opacity-40"
                  >
                    ← ایستگاه قبل
                  </button>
                  <button
                    type="button"
                    data-testid="sync-next-btn"
                    disabled={safeIndex >= filteredMoments.length - 1}
                    onClick={() => setSelectedIndex((i) => Math.min(filteredMoments.length - 1, i + 1))}
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-gold/40 disabled:opacity-40"
                  >
                    ایستگاه بعد →
                  </button>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={Math.max(0, filteredMoments.length - 1)}
                value={safeIndex}
                data-testid="sync-slider"
                onChange={(e) => setSelectedIndex(Number(e.target.value))}
                aria-label="اسلایدر زمانی تاریخ ایران و جهان"
                className="mt-4 w-full accent-amber-400"
              />

              <div className="mt-2 flex justify-between text-[11px] text-slate-400">
                <span>{filteredMoments[0]?.yearLabel}</span>
                <span>{filteredMoments[filteredMoments.length - 1]?.yearLabel}</span>
              </div>
            </div>
          </div>
        )}

        {/* Mode 2: Featured Iranian Figure / Event Picker */}
        {mode === 'figures' && (
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {featuredFigures.map((item) => {
              const isSelected = item.id === current.id
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`sync-figure-${item.id}`}
                  onClick={() => jumpToMomentById(item.id)}
                  className={`flex flex-col items-start rounded-2xl border p-3 text-right transition ${
                    isSelected
                      ? 'border-turquoise bg-turquoise/15 text-teal-50'
                      : 'border-white/10 bg-slate-900/60 text-slate-200 hover:border-turquoise/45'
                  }`}
                >
                  <span className="text-sm font-extrabold">{item.featuredFigure?.label}</span>
                  <span className="mt-1 text-[11px] text-slate-400">{item.featuredFigure?.subtitle}</span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Active Moment Banner + Iran Anchor Card */}
      <section className="mt-8 rounded-3xl border border-gold/30 bg-gradient-to-br from-amber-950/35 via-slate-950/90 to-slate-950/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="sync-active-year"
              className="rounded-full border border-gold/40 bg-gold/15 px-3.5 py-1 text-sm font-black text-gold"
            >
              {current.yearLabel}
            </span>
            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${certainty.cls}`}>
              {certainty.label}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              to="/dynasty/$slug"
              params={{ slug: current.iran.dynastySlug }}
              className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 font-semibold text-amber-100 transition hover:bg-gold/20"
            >
              دودمان {current.iran.dynastyLabel} ↗
            </Link>
            {current.iran.luminarySlug && current.iran.luminaryLabel && (
              <Link
                to="/luminary/$slug"
                params={{ slug: current.iran.luminarySlug }}
                className="rounded-full border border-turquoise/35 bg-turquoise/10 px-3 py-1 font-semibold text-turquoise transition hover:bg-turquoise/20"
              >
                زندگینامهٔ {current.iran.luminaryLabel} ↗
              </Link>
            )}
          </div>
        </div>

        <h2 data-testid="sync-active-title" className="mt-4 text-xl font-black text-amber-50 sm:text-2xl">
          {current.title}
        </h2>

        <div className="mt-4 rounded-2xl border border-gold/25 bg-slate-950/75 p-4">
          <div className="text-xs font-extrabold text-gold">ایران: {current.iran.headline}</div>
          <p className="mt-1.5 text-sm leading-7 text-slate-200">{current.iran.detail}</p>
        </div>
      </section>

      {/* Simultaneous World Columns */}
      <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label="هم‌زمان در جهان">
        <article className="rounded-2xl border border-sky-400/25 bg-slate-950/85 p-5">
          <div className="text-xs font-bold text-sky-300">مدیترانه و اروپا</div>
          <h3 className="mt-1.5 text-base font-extrabold text-slate-100">{current.mediterraneanEurope.headline}</h3>
          <p className="mt-2 text-xs leading-7 text-slate-300">{current.mediterraneanEurope.detail}</p>
        </article>

        <article className="rounded-2xl border border-rose-400/25 bg-slate-950/85 p-5">
          <div className="text-xs font-bold text-rose-300">چین و شرق آسیا</div>
          <h3 className="mt-1.5 text-base font-extrabold text-slate-100">{current.chinaEastAsia.headline}</h3>
          <p className="mt-2 text-xs leading-7 text-slate-300">{current.chinaEastAsia.detail}</p>
        </article>

        <article className="rounded-2xl border border-amber-400/25 bg-slate-950/85 p-5">
          <div className="text-xs font-bold text-amber-300">هند و آسیای جنوبی</div>
          <h3 className="mt-1.5 text-base font-extrabold text-slate-100">{current.indiaSouthAsia.headline}</h3>
          <p className="mt-2 text-xs leading-7 text-slate-300">{current.indiaSouthAsia.detail}</p>
        </article>

        <article className="rounded-2xl border border-emerald-400/25 bg-slate-950/85 p-5">
          <div className="text-xs font-bold text-emerald-300">دیگر تمدن‌ها (آمریکا و آفریقا)</div>
          <h3 className="mt-1.5 text-base font-extrabold text-slate-100">{current.americasAfrica.headline}</h3>
          <p className="mt-2 text-xs leading-7 text-slate-300">{current.americasAfrica.detail}</p>
        </article>
      </section>

      {/* Surprising Contemporaries */}
      <section className="mt-6 rounded-3xl border border-turquoise/30 bg-turquoise/10 p-5">
        <h3 className="text-sm font-black text-turquoise">هم‌عصرهای شگفت‌انگیز</h3>
        <ul className="mt-2.5 space-y-2 text-sm leading-7 text-slate-100">
          {current.surprisingContemporaries.map((fact) => (
            <li key={fact} className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              <span>{fact}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Three-Layer Analysis */}
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-emerald-400/25 bg-emerald-950/20 p-5">
          <h3 className="text-sm font-extrabold text-emerald-300">شواهد تاریخی</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">{current.historicalEvidence}</p>
        </article>
        <article className="rounded-2xl border border-gold/25 bg-amber-950/20 p-5">
          <h3 className="text-sm font-extrabold text-gold">خوانش فکری</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">{current.philosophicalReading}</p>
        </article>
        <article className="rounded-2xl border border-turquoise/25 bg-cyan-950/20 p-5">
          <h3 className="text-sm font-extrabold text-turquoise">معنای امروز</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">{current.modernMeaning}</p>
        </article>
      </section>

      {/* Sources */}
      <section className="mt-6 rounded-2xl border border-white/10 bg-slate-950/75 p-5">
        <h3 className="text-xs font-bold text-slate-300">منابع این ایستگاه تاریخی</h3>
        <ul className="mt-2 list-disc space-y-1 pr-5 text-xs text-slate-400">
          {current.sources.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
