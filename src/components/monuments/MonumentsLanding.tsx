import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  MONUMENTS,
  MONUMENT_ERAS,
  type Monument,
  type MonumentEraId,
  type TimeOfDay,
} from '../../data/monuments'
import { fa } from '../../lib/format'
import { MonumentSilhouette } from './MonumentSilhouette'
import './monuments.css'

const LazyMonumentViewport = lazy(() => import('./three/MonumentViewport'))

const MAX_HEIGHT = Math.max(...MONUMENTS.map((m) => m.heightMeters))

export function MonumentsLanding() {
  const [mounted, setMounted] = useState(false)
  const [heroSlug, setHeroSlug] = useState<string>('taq-kasra')
  const [heroMorph, setHeroMorph] = useState<number>(1)
  const [heroTime, setHeroTime] = useState<TimeOfDay>('sunset')
  const [eraFilter, setEraFilter] = useState<'all' | MonumentEraId>('all')

  useEffect(() => {
    setMounted(true)
  }, [])

  const heroMonument: Monument = useMemo(
    () => MONUMENTS.find((m) => m.slug === heroSlug) ?? MONUMENTS[0],
    [heroSlug],
  )

  const filteredMonuments = useMemo(
    () => (eraFilter === 'all' ? MONUMENTS : MONUMENTS.filter((m) => m.eraId === eraFilter)),
    [eraFilter],
  )

  return (
    <div className="mon-page" dir="rtl">
      {/* === LUMINOUS PERSIAN HERO WITH LIVE INTERACTIVE 3D SHOWCASE === */}
      <section className="mon-girih-bg text-amber-50 pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="relative z-10 mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Editorial & Controls Column */}
            <motion.div
              className="lg:col-span-5 space-y-5"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/15 px-3.5 py-1 text-xs font-bold text-amber-200">
                <span className="inline-block size-2 rounded-full bg-teal-300" />
                نمایشگاه تعاملی سه‌بعدی · هشت بنای ماندگار ایران
              </div>

              <h1 className="text-3xl sm:text-5xl font-black leading-tight tracking-tight text-white">
                بناهای ماندگار{' '}
                <span className="bg-gradient-to-l from-amber-300 via-yellow-200 to-teal-300 bg-clip-text text-transparent">
                  تاریخ ایران
                </span>{' '}
                در سه‌بعدی
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-amber-50/90">
                از طاق سهمی‌وار کسری و ستون‌های بیست‌متری تخت‌جمشید تا زیگورات چغازنبیل، گنبد قابوس، میدان نقش جهان و برج آزادی. هر بنا را هم به شکل{' '}
                <strong className="text-amber-300">امروز</strong> ببینید و هم در{' '}
                <strong className="text-teal-300">بازسازی فرضی</strong> قدم بزنید، از بالا و اطراف بچرخانید و با نور سپیده‌دم تا شب تماشا کنید — کاملاً رویه‌ای و سبک برای وب.
              </p>

              {/* Hero Today <-> Reconstructed Toggle & CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  data-testid="hero-morph-toggle"
                  onClick={() => setHeroMorph((m) => (m > 0.5 ? 0 : 1))}
                  className="mon-hud-btn mon-hud-btn-gold !px-4 !py-2.5 !text-sm"
                >
                  {heroMorph > 0.5 ? 'نمایش وضعیت امروز' : 'بازسازی سه‌بعدی بنا'}
                </button>

                <Link
                  to="/monuments/$slug"
                  params={{ slug: heroMonument.slug }}
                  data-testid="hero-enter-walkthrough"
                  className="mon-hud-btn mon-hud-btn-active !px-5 !py-2.5 !text-sm"
                >
                  ورود به گشت سه‌بعدی {heroMonument.name} ←
                </Link>
              </div>

              {/* Quick Time-of-Day Pills */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-amber-200/80 ml-1">نور آسمان:</span>
                {(
                  [
                    ['dawn', 'سپیده‌دم'],
                    ['noon', 'نیمروز'],
                    ['sunset', 'غروب طلایی'],
                    ['night', 'شب و مشعل‌ها'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setHeroTime(id)}
                    className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                      heroTime === id
                        ? 'bg-teal-400 text-slate-950'
                        : 'bg-white/10 text-amber-100 hover:bg-white/20'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Quick Hero Monument Switcher Strip */}
              <div className="pt-2">
                <div className="text-xs text-amber-200/80 mb-2">پیش‌نمایش سریع در صحنهٔ سه‌بعدی:</div>
                <div className="flex flex-wrap gap-1.5" data-testid="hero-switcher">
                  {MONUMENTS.map((m) => (
                    <button
                      key={m.slug}
                      type="button"
                      onClick={() => setHeroSlug(m.slug)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer border ${
                        heroSlug === m.slug
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-950/35 text-amber-100 border-white/15 hover:border-teal-300/60'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Live Interactive 3D Hero Stage */}
            <motion.div
              className="lg:col-span-7"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mon-hero-stage" data-testid="hero-3d-stage">
                {mounted ? (
                  <Suspense fallback={<MonumentSilhouette monument={heroMonument} className="w-full h-full" />}>
                    <LazyMonumentViewport
                      monument={heroMonument}
                      morph={heroMorph}
                      timeOfDay={heroTime}
                      cameraPreset="overview"
                      presetNonce={0}
                      walkMode={false}
                      tourActive={false}
                      soundEnabled={false}
                      activeHotspotId={null}
                      onSelectHotspot={() => undefined}
                      compact
                      showMiniMap={false}
                    />
                  </Suspense>
                ) : (
                  <MonumentSilhouette monument={heroMonument} className="w-full h-full" />
                )}

                {/* Floating Hero Stage Overlay Badge */}
                <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
                  <div className="mon-hud-glass rounded-xl px-3 py-1.5 text-xs">
                    <span className="font-black text-amber-300">{heroMonument.name}</span>
                    <span className="mx-1.5 text-white/40">·</span>
                    <span className="text-teal-200">{heroMonument.eraLabel}</span>
                  </div>
                  <div className="mon-hud-glass rounded-xl px-3 py-1.5 text-xs font-bold">
                    {heroMorph > 0.5 ? 'حالت بازسازی‌شده (فرضی)' : 'وضعیت امروز'}
                  </div>
                </div>

                {/* Bottom Morph Slider inside Hero Stage */}
                <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between gap-3 mon-hud-glass rounded-xl px-3.5 py-2">
                  <span className="text-[11px] font-bold text-amber-200 whitespace-nowrap">امروز</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(heroMorph * 100)}
                    onChange={(e) => setHeroMorph(Number(e.target.value) / 100)}
                    aria-label="لغزندهٔ تبدیل امروز به بازسازی‌شده"
                    className="mon-slider flex-1"
                  />
                  <span className="text-[11px] font-bold text-teal-300 whitespace-nowrap">بازسازی‌شده</span>
                </div>
              </div>
              <p className="mt-2.5 text-center text-xs text-amber-100/75">
                با ماوس یا لمس، بنا را ۳۶۰ درجه بچرخانید · لغزنده را بکشید تا ویرانه‌ها زنده شوند
              </p>
            </motion.div>
          </div>

          {/* Monumental Scale Comparison Strip */}
          <div className="mt-10 rounded-2xl border border-amber-300/25 bg-slate-950/35 p-4 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="text-sm font-extrabold text-amber-200">مقایسهٔ ارتفاع بناهای نمایشگاه (به متر)</h2>
              <span className="text-xs text-teal-200/85">مقیاس واقعی در کنار قد انسان (۱٫۷۵ متر)</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {MONUMENTS.map((m) => {
                const pct = Math.max(18, Math.round((m.heightMeters / MAX_HEIGHT) * 100))
                return (
                  <Link
                    key={m.slug}
                    to="/monuments/$slug"
                    params={{ slug: m.slug }}
                    className="group flex flex-col justify-end rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 p-2.5 transition"
                  >
                    <div className="h-14 flex items-end mb-2">
                      <div
                        className="w-full rounded-t-md transition-all group-hover:brightness-110"
                        style={{
                          height: `${pct}%`,
                          background: `linear-gradient(180deg, ${m.secondaryHex}, ${m.accentHex})`,
                        }}
                      />
                    </div>
                    <div className="text-xs font-bold text-white truncate">{m.name}</div>
                    <div className="text-[11px] text-amber-200/90">{fa(m.heightMeters)} متر</div>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* === ERA FILTER & GALLERY SECTION === */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-block rounded-full bg-teal-600/10 text-teal-800 border border-teal-600/25 px-3 py-1 text-xs font-bold mb-2">
              از ۱۲۵۰ پیش از میلاد تا دوران معاصر
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              تالار آثار سه‌بعدی ایران
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              دورهٔ تاریخی را انتخاب کنید و وارد گشت تعاملی، حالت قدم‌زدن و پروندهٔ مستند هر بنا شوید.
            </p>
          </div>
          <div className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-300/60 rounded-xl px-3.5 py-2 self-start">
            نمایش {fa(filteredMonuments.length)} از {fa(MONUMENTS.length)} اثر
          </div>
        </div>

        {/* Era Filter Pills */}
        <div
          className="flex flex-wrap gap-2 mb-8"
          role="tablist"
          aria-label="فیلتر دورهٔ تاریخی"
          data-testid="era-filter-bar"
        >
          {MONUMENT_ERAS.map((era) => {
            const active = eraFilter === era.id
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`era-filter-${era.id}`}
                onClick={() => setEraFilter(era.id)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer border ${
                  active
                    ? 'bg-teal-700 text-white border-teal-700 shadow-md shadow-teal-700/20'
                    : 'bg-white text-slate-700 border-amber-700/20 hover:border-teal-600/50 hover:text-teal-800'
                }`}
              >
                {era.label}
              </button>
            )
          })}
        </div>

        {/* Monument Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="monuments-gallery">
          {filteredMonuments.map((m, idx) => (
            <motion.article
              key={m.slug}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="mon-card flex flex-col"
              data-testid={`monument-card-${m.slug}`}
            >
              <Link to="/monuments/$slug" params={{ slug: m.slug }} className="relative block overflow-hidden">
                <MonumentSilhouette monument={m} className="w-full h-44 block" />
                <div className="absolute top-3 right-3 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-slate-950/75 backdrop-blur px-2.5 py-0.5 text-[11px] font-bold text-amber-200 border border-amber-300/35">
                    {m.eraLabel}
                  </span>
                  {m.unescoYear && (
                    <span className="rounded-full bg-teal-700/90 backdrop-blur px-2.5 py-0.5 text-[11px] font-bold text-white">
                      یونسکو {fa(m.unescoYear)}
                    </span>
                  )}
                </div>
                <div className="absolute bottom-2.5 left-3 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-bold text-amber-100">
                  ارتفاع {fa(m.heightMeters)} متر
                </div>
              </Link>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-black text-slate-900">{m.name}</h3>
                    <span className="text-[11px] font-semibold text-slate-500 mt-1">{m.location.split('،')[0]}</span>
                  </div>
                  <p className="text-xs font-semibold text-teal-800">{m.dimensionsLabel}</p>
                  <p className="text-sm leading-relaxed text-slate-600">{m.lede}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-amber-900/10">
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-lg bg-amber-50 border border-amber-200/80 p-2">
                      <div className="font-bold text-amber-900 mb-0.5">امروز</div>
                      <div className="text-slate-700 line-clamp-2">{m.todaySummary}</div>
                    </div>
                    <div className="rounded-lg bg-teal-50 border border-teal-200/80 p-2">
                      <div className="font-bold text-teal-900 mb-0.5">بازسازی‌شده</div>
                      <div className="text-slate-700 line-clamp-2">{m.reconstructedSummary}</div>
                    </div>
                  </div>

                  <Link
                    to="/monuments/$slug"
                    params={{ slug: m.slug }}
                    className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-l from-teal-700 to-teal-600 hover:from-teal-800 hover:to-teal-700 text-white font-bold text-sm py-2.5 px-4 transition shadow-sm"
                  >
                    <span>گشت سه‌بعدی و قدم‌زدن</span>
                    <span aria-hidden="true">←</span>
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* === EPISTEMIC TRANSPARENCY & PHILOSOPHY SECTION === */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="rounded-3xl border border-amber-700/20 bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-3">
            روش‌شناسی: جداسازی شواهد تاریخی از بازسازی فرضی
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 mb-6">
            دقت تاریخی از جلوهٔ نمایشی مهم‌تر است. در صفحهٔ هر بنا چهار لایه را با برچسب روشن از هم جدا کرده‌ایم تا بازدیدکننده بداند چه چیزی از کاوش باستان‌شناسی و سندهای ثبت‌شده می‌آید و چه بخشی بازآفرینی تفسیری است:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4">
              <div className="font-black text-amber-900 mb-1">۱. شواهد تاریخی</div>
              <p className="text-xs leading-relaxed text-slate-700">
                ابعاد اندازه‌گیری‌شده، بقایای پابرجا، کتیبه‌ها و گزارش‌های کاوش باستان‌شناسان.
              </p>
            </div>
            <div className="rounded-2xl bg-teal-50/80 border border-teal-200 p-4">
              <div className="font-black text-teal-900 mb-1">۲. مرز بازسازی فرضی</div>
              <p className="text-xs leading-relaxed text-slate-700">
                بخش‌هایی مانند رنگ‌آمیزی، فرش بهارستان یا سقف‌های ازبین‌رفته که با صراحت «فرضی» برچسب می‌خورند.
              </p>
            </div>
            <div className="rounded-2xl bg-blue-50/80 border border-blue-200 p-4">
              <div className="font-black text-blue-900 mb-1">۳. خوانش فلسفی</div>
              <p className="text-xs leading-relaxed text-slate-700">
                بررسی نسبت بنا با مالکیت، نهادهای شهری، همکاری داوطلبانه و حدود قدرت سیاسی.
              </p>
            </div>
            <div className="rounded-2xl bg-rose-50/80 border border-rose-200 p-4">
              <div className="font-black text-rose-900 mb-1">۴. معنای امروز</div>
              <p className="text-xs leading-relaxed text-slate-700">
                پیوند مهندسی کهن ایران با معماری معاصر و ضرورت نگهداری پایدار از میراث فرهنگی.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
