import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  CHAPAR_ROUTES,
  TRAVEL_MODES,
  simulateJourney,
} from '../data/chapar'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/chapar')({
  head: () =>
    seo({
      title: 'چاپارخانه: شبیه‌ساز سفر و پست در شش شاهراه تاریخ ایران',
      description: 'شبیه‌ساز زندهٔ سفر و پست در شش شاهراه تاریخی ایران از راه شاهی شوش تا سارد و جادهٔ ابریشم؛ مقایسهٔ چاپار هخامنشی، کاروان، کالسکه و امروز.',
      path: '/chapar',
    }),
  component: ChaparSimulatorPage,
})

function interpolatePoint(
  waypoints: readonly { x: number; y: number; kmFromStart: number; name: string }[],
  progress01: number,
) {
  const totalKm = waypoints[waypoints.length - 1].kmFromStart
  const targetKm = progress01 * totalKm
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i]
    const b = waypoints[i + 1]
    if (targetKm <= b.kmFromStart || i === waypoints.length - 2) {
      const span = Math.max(1, b.kmFromStart - a.kmFromStart)
      const t = Math.max(0, Math.min(1, (targetKm - a.kmFromStart) / span))
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        nearestName: t < 0.5 ? a.name : b.name,
        km: Math.round(targetKm),
      }
    }
  }
  const last = waypoints[waypoints.length - 1]
  return { x: last.x, y: last.y, nearestName: last.name, km: totalKm }
}

function ChaparSimulatorPage() {
  const [routeId, setRouteId] = useState<string>(CHAPAR_ROUTES[0].id)
  const [modeId, setModeId] = useState<string>(TRAVEL_MODES[0].id)
  const [progress, setProgress] = useState(0)
  const [running, setRunning] = useState(false)

  const activeRoute = useMemo(
    () => CHAPAR_ROUTES.find((r) => r.id === routeId) ?? CHAPAR_ROUTES[0],
    [routeId],
  )
  const activeMode = useMemo(
    () => TRAVEL_MODES.find((m) => m.id === modeId) ?? TRAVEL_MODES[0],
    [modeId],
  )

  const simulation = useMemo(
    () => simulateJourney(activeRoute, activeMode),
    [activeRoute, activeMode],
  )

  const allComparisons = useMemo(
    () => TRAVEL_MODES.map((m) => simulateJourney(activeRoute, m)),
    [activeRoute],
  )

  useEffect(() => {
    if (!running) return
    const stepMs = 60
    const durationMs = Math.max(1800, Math.min(7000, Math.round(simulation.daysExact * 90)))
    const increment = stepMs / durationMs
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p + increment >= 1) {
          setRunning(false)
          return 1
        }
        return p + increment
      })
    }, stepMs)
    return () => window.clearInterval(timer)
  }, [running, simulation.daysExact])

  const traveler = useMemo(
    () => interpolatePoint(activeRoute.waypoints, progress),
    [activeRoute.waypoints, progress],
  )

  const polyline = activeRoute.waypoints.map((w) => `${w.x},${w.y}`).join(' ')

  const selectRoute = (id: string) => {
    setRouteId(id)
    setRunning(false)
    setProgress(0)
  }

  const selectMode = (id: string) => {
    setModeId(id)
    setRunning(false)
    setProgress(0)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
          شبیه‌ساز سفر، کاروانسرا و پست · ۶ شاهراه تاریخی ایران
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
          چاپارخانه: شبیه‌ساز سفر در تاریخ ایران
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
          مسیر و شیوهٔ سفر را انتخاب کنید تا زمان پیمودن راه، تعداد چاپارخانه و کاروانسرا، شمار اسب یا شتر، آب و
          آذوقهٔ لازم و مقایسهٔ سرعت چاپار هخامنشی، کاروان ابریشم، کاروان صفوی، کالسکهٔ قاجاری و سفر امروزی را زنده
          ببینید.
        </p>

        {/* Route selector */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-bold text-gold">۱. انتخاب مسیر تاریخی:</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {CHAPAR_ROUTES.map((r) => {
              const selected = r.id === activeRoute.id
              return (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`chapar-route-${r.id}`}
                  onClick={() => selectRoute(r.id)}
                  className={`rounded-2xl border p-3.5 text-right transition ${
                    selected
                      ? 'border-gold bg-gold/15'
                      : 'border-ink/15 bg-canvas/60 hover:border-gold/40'
                  }`}
                >
                  <p className="text-sm font-extrabold text-ink">{r.title}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{r.subtitle}</p>
                  <p className="mt-1.5 text-[11px] font-bold text-turquoise">
                    {r.distanceKm.toLocaleString('fa-IR')} کیلومتر · {r.eraContext}
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Mode selector */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-bold text-gold">۲. انتخاب دوره و شیوهٔ سفر:</p>
          <div className="flex flex-wrap gap-2">
            {TRAVEL_MODES.map((m) => {
              const selected = m.id === activeMode.id
              return (
                <button
                  key={m.id}
                  type="button"
                  data-testid={`chapar-mode-${m.id}`}
                  onClick={() => selectMode(m.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    selected
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-ink/15 bg-canvas/60 text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {m.name} ({m.era})
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* Interactive Animated Route Map + Live Computed Stats */}
      <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-gold/25 bg-[#0c162c] p-4 shadow-lg lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-sm font-extrabold text-ivory sm:text-base">
                {activeRoute.title} — {activeMode.name}
              </h2>
              <p className="text-xs text-ivory/75">
                موقعیت فعلی: {traveler.nearestName} ({traveler.km.toLocaleString('fa-IR')} کیلومتر)
              </p>
            </div>
            <button
              type="button"
              data-testid="chapar-start-btn"
              onClick={() => {
                if (progress >= 1) setProgress(0)
                setRunning((r) => !r)
              }}
              className="rounded-xl bg-gold px-4 py-2 text-xs font-extrabold text-night transition hover:bg-gold-bright"
            >
              {running ? 'توقف سفر' : progress >= 1 ? 'سفر دوباره' : 'آغاز سفر'}
            </button>
          </div>

          <svg
            viewBox="0 0 680 340"
            role="img"
            aria-label={`نقشهٔ مسیر ${activeRoute.title}`}
            className="h-auto w-full rounded-2xl border border-gold/20 bg-[#081021]"
          >
            <defs>
              <pattern id="chapar-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#d9b45a" strokeOpacity="0.07" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="680" height="340" fill="url(#chapar-grid)" />

            {/* Base route path */}
            <polyline
              points={polyline}
              fill="none"
              stroke="#475569"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="7 7"
            />

            {/* Highlighted active route glow */}
            <polyline
              points={polyline}
              fill="none"
              stroke={activeMode.accentColor}
              strokeOpacity="0.55"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Waypoints */}
            {activeRoute.waypoints.map((w, idx) => (
              <g key={w.name}>
                <circle
                  cx={w.x}
                  cy={w.y}
                  r={idx === 0 || idx === activeRoute.waypoints.length - 1 ? 7.5 : 5}
                  fill="#0f1f4b"
                  stroke="#f2d68b"
                  strokeWidth="2"
                />
                <text
                  x={w.x}
                  y={w.y - 12}
                  textAnchor="middle"
                  fill="#f6efe1"
                  fontSize="11.5"
                  fontWeight="700"
                >
                  {w.name}
                </text>
                <text
                  x={w.x}
                  y={w.y + 20}
                  textAnchor="middle"
                  fill="#9be7df"
                  fontSize="9.5"
                >
                  {w.kmFromStart.toLocaleString('fa-IR')} کم
                </text>
              </g>
            ))}

            {/* Animated Traveler Marker */}
            <g transform={`translate(${traveler.x}, ${traveler.y})`}>
              <circle r="13" fill={activeMode.accentColor} fillOpacity="0.28" />
              <circle r="7" fill={activeMode.accentColor} stroke="#070d1f" strokeWidth="2" />
            </g>
          </svg>

          {/* Progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-[11px] text-ivory/75">
              <span>پیشرفت سفر</span>
              <span>{Math.round(progress * 100).toLocaleString('fa-IR')}٪</span>
            </div>
            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${Math.round(progress * 100)}%`,
                  backgroundColor: activeMode.accentColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* Live Stats */}
        <div
          data-testid="chapar-stats"
          className="flex flex-col justify-between rounded-3xl border border-gold/25 bg-surface/85 p-6 lg:col-span-5"
        >
          <div>
            <p className="text-xs font-bold text-gold">برآورد زندهٔ سفر</p>
            <h2 className="mt-1 text-2xl font-extrabold text-ink" data-testid="chapar-duration">
              {simulation.formattedDuration}
            </h2>
            <p className="mt-2 text-xs leading-6 text-ink-soft">{activeMode.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-ink/12 bg-canvas/70 p-3.5">
                <p className="text-[11px] text-ink-soft">ایستگاه / کاروانسرا</p>
                <p className="mt-1 text-lg font-extrabold text-gold">
                  {simulation.stationsCount.toLocaleString('fa-IR')} منزل
                </p>
              </div>
              <div className="rounded-2xl border border-ink/12 bg-canvas/70 p-3.5">
                <p className="text-[11px] text-ink-soft">{activeMode.mountLabel}</p>
                <p className="mt-1 text-lg font-extrabold text-turquoise">
                  {simulation.mountsNeeded.toLocaleString('fa-IR')}
                </p>
              </div>
              <div className="rounded-2xl border border-ink/12 bg-canvas/70 p-3.5">
                <p className="text-[11px] text-ink-soft">آب موردنیاز</p>
                <p className="mt-1 text-lg font-extrabold text-ink">
                  {simulation.waterLiters.toLocaleString('fa-IR')} لیتر
                </p>
              </div>
              <div className="rounded-2xl border border-ink/12 bg-canvas/70 p-3.5">
                <p className="text-[11px] text-ink-soft">آذوقهٔ تقریبی</p>
                <p className="mt-1 text-lg font-extrabold text-ink">
                  {simulation.foodKg.toLocaleString('fa-IR')} کیلوگرم
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-turquoise/30 bg-turquoise/5 p-3.5 text-xs leading-6 text-ink">
              نسبت زمان به سفر امروزی:{' '}
              <strong className="text-turquoise">
                {simulation.speedRatioVsModern <= 1.1
                  ? 'مبنای مقایسهٔ امروزی (۱ برابر)'
                  : `حدود ${simulation.speedRatioVsModern.toLocaleString('fa-IR')} برابر کندتر از امروز`}
              </strong>
            </div>
          </div>

          <div className="mt-4 border-t border-ink/10 pt-3 text-xs leading-6 text-ink-soft">
            <p className="font-bold text-gold">گزارش تاریخی این مسیر</p>
            <p className="mt-1">{activeRoute.historicalAccount}</p>
            <p className="mt-1.5 text-[11px]">منبع: {activeRoute.source}</p>
          </div>
        </div>
      </section>

      {/* Side-by-side comparison table across all 5 eras */}
      <section aria-label="مقایسهٔ پنج دوره روی این مسیر" className="mb-8 rounded-3xl border border-ink/15 bg-surface/80 p-6">
        <h2 className="text-lg font-extrabold text-ink">
          مقایسهٔ هر پنج شیوهٔ سفر در مسیر {activeRoute.title}
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] border-collapse text-right text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-gold">
                <th className="py-2.5 pl-3 font-bold">شیوهٔ سفر</th>
                <th className="py-2.5 px-3 font-bold">مدت سفر</th>
                <th className="py-2.5 px-3 font-bold">ایستگاه / کاروانسرا</th>
                <th className="py-2.5 px-3 font-bold">آب تقریبی</th>
                <th className="py-2.5 pr-3 font-bold">نسبت به امروز</th>
              </tr>
            </thead>
            <tbody>
              {allComparisons.map((sim) => {
                const isCurrent = sim.mode.id === activeMode.id
                return (
                  <tr
                    key={sim.mode.id}
                    className={`border-b border-ink/10 ${isCurrent ? 'bg-gold/10 font-bold text-ink' : 'text-ink-soft'}`}
                  >
                    <td className="py-3 pl-3">{sim.mode.name}</td>
                    <td className="py-3 px-3 text-ink">{sim.formattedDuration}</td>
                    <td className="py-3 px-3">{sim.stationsCount.toLocaleString('fa-IR')}</td>
                    <td className="py-3 px-3">{sim.waterLiters.toLocaleString('fa-IR')} لیتر</td>
                    <td className="py-3 pr-3">
                      {sim.speedRatioVsModern <= 1.1
                        ? '۱×'
                        : `${sim.speedRatioVsModern.toLocaleString('fa-IR')}×`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-wrap gap-3 text-xs">
          <Link to="/roads" className="text-turquoise underline underline-offset-4 hover:text-gold">
            نقشهٔ راه‌های ایران باستان
          </Link>
          <span className="text-ink-soft">·</span>
          <Link to="/trade-routes" className="text-turquoise underline underline-offset-4 hover:text-gold">
            شبیه‌ساز بازرگانی راه شاهی و ابریشم
          </Link>
        </div>
      </section>
    </main>
  )
}
