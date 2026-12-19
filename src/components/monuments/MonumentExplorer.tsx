import { Link, useNavigate } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  MONUMENTS,
  type CameraPresetId,
  type Monument,
  type MonumentHotspot,
  type TimeOfDay,
} from '../../data/monuments'
import { fa } from '../../lib/format'
import { MonumentSilhouette } from './MonumentSilhouette'
import './monuments.css'

const LazyMonumentViewport = lazy(() => import('./three/MonumentViewport'))

const CAMERA_PRESETS: readonly { id: CameraPresetId; label: string }[] = [
  { id: 'overview', label: 'نمای کلی' },
  { id: 'top', label: 'از بالا' },
  { id: 'front', label: 'روبه‌رو' },
  { id: 'right', label: 'راست' },
  { id: 'left', label: 'چپ' },
  { id: 'inside', label: 'داخل بنا' },
]

const TIMES_OF_DAY: readonly { id: TimeOfDay; label: string }[] = [
  { id: 'dawn', label: 'سپیده‌دم' },
  { id: 'noon', label: 'نیمروز' },
  { id: 'sunset', label: 'غروب طلایی' },
  { id: 'night', label: 'شب و مشعل‌ها' },
]

export function MonumentExplorer({ monument }: { monument: Monument }) {
  const navigate = useNavigate()
  const stageRef = useRef<HTMLDivElement | null>(null)
  const [mounted, setMounted] = useState(false)
  const [morph, setMorph] = useState<number>(1)
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('noon')
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview')
  const [presetNonce, setPresetNonce] = useState(0)
  const [walkMode, setWalkMode] = useState(false)
  const [tourActive, setTourActive] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [showMiniMap, setShowMiniMap] = useState(true)
  const [activeHotspot, setActiveHotspot] = useState<MonumentHotspot | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Reset per-monument UI state when navigating between monuments
  useEffect(() => {
    setMorph(1)
    setCameraPreset('overview')
    setPresetNonce((n) => n + 1)
    setWalkMode(false)
    setTourActive(false)
    setActiveHotspot(null)
  }, [monument.slug])

  const selectPreset = (id: CameraPresetId) => {
    setWalkMode(false)
    setTourActive(false)
    setCameraPreset(id)
    setPresetNonce((n) => n + 1)
  }

  const toggleWalkMode = () => {
    setTourActive(false)
    setWalkMode((w) => !w)
  }

  const toggleTour = () => {
    setWalkMode(false)
    setTourActive((t) => !t)
  }

  const toggleFullscreen = () => {
    const el = stageRef.current
    if (!el || typeof document === 'undefined') return
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined)
    } else {
      void el.requestFullscreen?.().catch(() => undefined)
    }
  }

  const currentIdx = MONUMENTS.findIndex((m) => m.slug === monument.slug)
  const prevMonument = MONUMENTS[(currentIdx - 1 + MONUMENTS.length) % MONUMENTS.length]
  const nextMonument = MONUMENTS[(currentIdx + 1) % MONUMENTS.length]

  return (
    <div className="mon-page" dir="rtl">
      {/* === IMMERSIVE 3D VIEWPORT & RTL GLASS HUD === */}
      <section ref={stageRef} className="mon-explorer-stage" aria-label={`نمای سه‌بعدی ${monument.name}`}>
        {mounted ? (
          <Suspense fallback={<MonumentSilhouette monument={monument} className="w-full h-full" />}>
            <LazyMonumentViewport
              monument={monument}
              morph={morph}
              timeOfDay={timeOfDay}
              cameraPreset={cameraPreset}
              presetNonce={presetNonce}
              walkMode={walkMode}
              tourActive={tourActive}
              soundEnabled={soundEnabled}
              activeHotspotId={activeHotspot?.id ?? null}
              onSelectHotspot={setActiveHotspot}
              showMiniMap={showMiniMap}
            />
          </Suspense>
        ) : (
          <MonumentSilhouette monument={monument} className="w-full h-full" />
        )}

        {/* TOP HUD BAR */}
        <div className="absolute top-3 right-3 left-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto mon-hud-glass rounded-2xl px-3 py-2 flex flex-wrap items-center gap-2">
            <Link
              to="/monuments"
              className="mon-hud-btn !py-1.5 !px-2.5 text-xs"
              data-testid="back-to-monuments"
            >
              → همهٔ بناها
            </Link>
            <select
              aria-label="انتخاب بنای تاریخی"
              data-testid="monument-switcher"
              value={monument.slug}
              onChange={(e) => {
                void navigate({ to: '/monuments/$slug', params: { slug: e.target.value } })
              }}
              className="rounded-lg bg-slate-900/90 border border-amber-300/35 text-amber-100 text-xs sm:text-sm font-bold px-2.5 py-1.5 outline-none cursor-pointer"
            >
              {MONUMENTS.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name} ({m.eraLabel})
                </option>
              ))}
            </select>
          </div>

          {/* Today <-> Reconstructed Toggle & Continuous 0%..100% Morph Slider */}
          <div className="pointer-events-auto mon-hud-glass rounded-2xl px-3 py-2 flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl bg-white/10 p-0.5">
              <button
                type="button"
                data-testid="mode-today"
                onClick={() => setMorph(0)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  morph < 0.25 ? 'bg-amber-400 text-slate-950' : 'text-amber-100 hover:text-white'
                }`}
              >
                امروز
              </button>
              <button
                type="button"
                data-testid="mode-reconstructed"
                onClick={() => setMorph(1)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  morph > 0.75 ? 'bg-teal-400 text-slate-950' : 'text-amber-100 hover:text-white'
                }`}
              >
                بازسازی‌شده
              </button>
            </div>

            <div className="flex items-center gap-2 min-w-[130px] sm:min-w-[160px]">
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(morph * 100)}
                onChange={(e) => setMorph(Number(e.target.value) / 100)}
                data-testid="morph-slider"
                aria-label="لغزندهٔ بازسازی زمانی از ۰ تا ۱۰۰ درصد"
                className="mon-slider flex-1"
              />
              <span className="text-[11px] font-bold text-amber-200 w-9 text-left" data-testid="morph-percent">
                {fa(Math.round(morph * 100))}٪
              </span>
            </div>
          </div>

          {/* Time-of-Day, Sound & Fullscreen */}
          <div className="pointer-events-auto mon-hud-glass rounded-2xl px-2.5 py-1.5 hidden md:flex items-center gap-1.5">
            {TIMES_OF_DAY.map((t) => (
              <button
                key={t.id}
                type="button"
                data-testid={`tod-${t.id}`}
                onClick={() => setTimeOfDay(t.id)}
                className={`mon-hud-btn !py-1 !px-2 !text-[11px] ${
                  timeOfDay === t.id ? 'mon-hud-btn-active' : ''
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              type="button"
              data-testid="sound-toggle"
              onClick={() => setSoundEnabled((s) => !s)}
              className={`mon-hud-btn !py-1 !px-2 !text-[11px] ${soundEnabled ? 'mon-hud-btn-gold' : ''}`}
              title="صدای محیطی (اختیاری)"
            >
              {soundEnabled ? 'صدا روشن' : 'صدا خاموش'}
            </button>
            <button
              type="button"
              onClick={() => setShowMiniMap((v) => !v)}
              className="mon-hud-btn !py-1 !px-2 !text-[11px]"
              title="نمایش یا پنهان‌کردن نقشهٔ پلان"
            >
              پلان
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="mon-hud-btn !py-1 !px-2 !text-[11px]"
              title="تمام‌صفحه"
            >
              تمام‌صفحه
            </button>
          </div>
        </div>

        {/* HOTSPOT STORY DRAWER */}
        {activeHotspot && (
          <aside
            data-testid="hotspot-drawer"
            aria-label={activeHotspot.title}
            className="absolute top-28 sm:top-20 right-3 z-20 w-[calc(100%-1.5rem)] sm:w-96 max-h-[45%] sm:max-h-none overflow-y-auto mon-hud-glass rounded-2xl p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-block rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/35 px-2.5 py-0.5 text-[11px] font-bold mb-1">
                  {activeHotspot.badge}
                </span>
                <h2 className="text-base font-black text-white">{activeHotspot.title}</h2>
              </div>
              <button
                type="button"
                aria-label="بستن"
                onClick={() => setActiveHotspot(null)}
                className="rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs leading-relaxed text-amber-50/95">{activeHotspot.summary}</p>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 text-[11px] leading-relaxed">
              <div className="font-bold text-teal-300 mb-0.5">شاهد تاریخی:</div>
              <div className="text-amber-50/90">{activeHotspot.evidence}</div>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-300/25 p-2.5 text-[11px] leading-relaxed">
              <div className="font-bold text-amber-300 mb-0.5">یادداشت بازسازی:</div>
              <div className="text-amber-50/90">{activeHotspot.reconstructionNote}</div>
            </div>
          </aside>
        )}

        {/* BOTTOM HUD BAR: Camera Presets + Walk Mode + Guided Tour */}
        <div className="absolute bottom-3 right-3 left-16 sm:left-20 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto mon-hud-glass rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto max-w-full">
            {CAMERA_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                data-testid={`preset-${p.id}`}
                onClick={() => selectPreset(p.id)}
                className={`mon-hud-btn !py-1.5 !px-2.5 !text-xs ${
                  !walkMode && !tourActive && cameraPreset === p.id ? 'mon-hud-btn-active' : ''
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="pointer-events-auto mon-hud-glass rounded-2xl p-1.5 flex items-center gap-1.5">
            <button
              type="button"
              data-testid="walk-mode-toggle"
              onClick={toggleWalkMode}
              className={`mon-hud-btn !py-1.5 !px-3 !text-xs ${walkMode ? 'mon-hud-btn-gold' : ''}`}
            >
              {walkMode ? 'خروج از قدم‌زدن' : 'قدم‌زدن (اول‌شخص)'}
            </button>
            <button
              type="button"
              data-testid="tour-toggle"
              onClick={toggleTour}
              className={`mon-hud-btn !py-1.5 !px-3 !text-xs ${tourActive ? 'mon-hud-btn-active' : ''}`}
            >
              {tourActive ? 'توقف تور' : 'تور سینمایی'}
            </button>
          </div>
        </div>
      </section>

      {/* === ARCHITECTURAL DOSSIER & HISTORICAL ANALYSIS === */}
      <article className="mx-auto max-w-6xl px-4 py-10 sm:py-14 space-y-10">
        {/* Title & Key Facts Strip */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-teal-700 text-white px-3 py-1">{monument.eraLabel}</span>
            <span className="rounded-full bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1">
              {monument.location}
            </span>
            {monument.unescoYear && (
              <span className="rounded-full bg-blue-100 text-blue-900 border border-blue-300 px-3 py-1">
                ثبت جهانی یونسکو ({fa(monument.unescoYear)})
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">{monument.name}</h1>
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed">{monument.subtitle}</p>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            <div className="rounded-2xl bg-white border border-amber-800/15 p-4">
              <dt className="text-xs font-bold text-slate-500">تاریخ ساخت</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{monument.dateLabel}</dd>
            </div>
            <div className="rounded-2xl bg-white border border-amber-800/15 p-4">
              <dt className="text-xs font-bold text-slate-500">ابعاد و ارتفاع</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{monument.dimensionsLabel}</dd>
            </div>
            <div className="rounded-2xl bg-white border border-amber-800/15 p-4">
              <dt className="text-xs font-bold text-slate-500">مصالح اصلی</dt>
              <dd className="mt-1 text-sm font-bold text-slate-900">{monument.primaryMaterial}</dd>
            </div>
            <div className="rounded-2xl bg-white border border-amber-800/15 p-4">
              <dt className="text-xs font-bold text-slate-500">دودمان و پیوندها</dt>
              <dd className="mt-1 text-sm font-bold flex flex-wrap gap-2">
                <Link
                  to="/dynasty/$slug"
                  params={{ slug: monument.dynastySlug }}
                  className="text-teal-700 hover:underline"
                >
                  {monument.dynastyName}
                </Link>
                {monument.heritageSlug && (
                  <>
                    <span className="text-slate-300">·</span>
                    <Link
                      to="/heritage/$slug"
                      params={{ slug: monument.heritageSlug }}
                      className="text-amber-700 hover:underline"
                    >
                      پروندهٔ میراث جهانی
                    </Link>
                  </>
                )}
              </dd>
            </div>
          </dl>
        </header>

        {/* Interactive Hotspot Quick List (accessible even without clicking 3D pins) */}
        <section aria-labelledby="hotspots-heading" className="space-y-3">
          <h2 id="hotspots-heading" className="text-xl font-black text-slate-900">
            نقاط شاخص معماری (قابل انتخاب در نمای سه‌بعدی)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {monument.hotspots.map((hs) => (
              <div
                key={hs.id}
                className="rounded-2xl bg-white border border-amber-800/15 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-slate-900 text-sm">{hs.title}</h3>
                  <span className="rounded-full bg-teal-50 text-teal-800 border border-teal-200 px-2.5 py-0.5 text-[11px] font-bold">
                    {hs.badge}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-700">{hs.summary}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Today vs Reconstructed Comparison Table */}
        <section aria-labelledby="compare-heading" className="space-y-3">
          <h2 id="compare-heading" className="text-xl font-black text-slate-900">
            مقایسهٔ وضعیت امروز در برابر بازسازی فرضی
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-amber-800/15 bg-white">
            <table className="w-full text-right text-sm border-collapse">
              <thead>
                <tr className="bg-amber-50/90 text-slate-900 border-b border-amber-800/15">
                  <th className="p-3.5 font-black">بخش بنا</th>
                  <th className="p-3.5 font-black text-amber-900">وضعیت امروز</th>
                  <th className="p-3.5 font-black text-teal-900">بازسازی فرضی سه‌بعدی</th>
                </tr>
              </thead>
              <tbody>
                {monument.comparisons.map((row) => (
                  <tr key={row.aspect} className="border-b last:border-b-0 border-slate-100">
                    <td className="p-3.5 font-bold text-slate-900 whitespace-nowrap">{row.aspect}</td>
                    <td className="p-3.5 text-slate-700 leading-relaxed">{row.today}</td>
                    <td className="p-3.5 text-slate-700 leading-relaxed">{row.reconstructed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Four Explicitly Separated Analytical Layers (docs/FOUNDATIONAL_PHILOSOPHY.md) */}
        <section aria-labelledby="analysis-heading" className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <h2 id="analysis-heading" className="sr-only">
            تحلیل چهارلایهٔ تاریخی و فلسفی
          </h2>

          <div className="rounded-2xl bg-white border border-amber-300/70 p-5 space-y-2">
            <div className="inline-block rounded-full bg-amber-100 text-amber-900 px-3 py-0.5 text-xs font-black">
              شواهد تاریخی و باستان‌شناسی
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{monument.historicalEvidence}</p>
          </div>

          <div className="rounded-2xl bg-white border border-teal-300/70 p-5 space-y-2">
            <div className="inline-block rounded-full bg-teal-100 text-teal-900 px-3 py-0.5 text-xs font-black">
              مرز بازسازی فرضی سه‌بعدی
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{monument.conjecturalBoundary}</p>
          </div>

          <div className="rounded-2xl bg-white border border-blue-300/70 p-5 space-y-2">
            <div className="inline-block rounded-full bg-blue-100 text-blue-900 px-3 py-0.5 text-xs font-black">
              خوانش فلسفی (مالکیت، آزادی و نهادها)
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{monument.philosophicalReading}</p>
          </div>

          <div className="rounded-2xl bg-white border border-rose-300/70 p-5 space-y-2">
            <div className="inline-block rounded-full bg-rose-100 text-rose-900 px-3 py-0.5 text-xs font-black">
              معنای امروز
            </div>
            <p className="text-sm leading-relaxed text-slate-700">{monument.todayMeaning}</p>
          </div>
        </section>

        {/* Academic Sources */}
        <section aria-labelledby="sources-heading" className="rounded-2xl bg-white border border-amber-800/15 p-5 space-y-3">
          <h2 id="sources-heading" className="text-lg font-black text-slate-900">
            منابع و ارجاعات
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pr-5">
            {monument.sources.map((s) => (
              <li key={s.title}>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-teal-800 hover:underline"
                  >
                    {s.title}
                  </a>
                ) : (
                  <span className="font-bold text-slate-900">{s.title}</span>
                )}
                {s.author && <span> — {s.author}</span>}
                {s.note && <span className="text-slate-500"> ({s.note})</span>}
              </li>
            ))}
          </ul>
        </section>

        {/* Previous / Next Monument Navigation */}
        <nav
          aria-label="جابه‌جایی میان بناهای سه‌بعدی"
          className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-amber-900/15"
        >
          <Link
            to="/monuments/$slug"
            params={{ slug: prevMonument.slug }}
            className="rounded-xl bg-white border border-amber-800/20 hover:border-teal-600 px-4 py-3 text-sm font-bold text-slate-800 transition"
          >
            → بنای پیشین: {prevMonument.name}
          </Link>
          <Link
            to="/monuments"
            className="rounded-xl bg-amber-100 hover:bg-amber-200 px-4 py-3 text-sm font-bold text-amber-950 transition"
          >
            بازگشت به تالار بناها
          </Link>
          <Link
            to="/monuments/$slug"
            params={{ slug: nextMonument.slug }}
            className="rounded-xl bg-white border border-amber-800/20 hover:border-teal-600 px-4 py-3 text-sm font-bold text-slate-800 transition"
          >
            بنای بعدی: {nextMonument.name} ←
          </Link>
        </nav>
      </article>
    </div>
  )
}
