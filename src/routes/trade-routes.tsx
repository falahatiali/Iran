import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  TRADE_ROUTES,
  calculateJourney,
  type TradeRouteId,
  type TravelMode,
} from '../data/tradeRoutes'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

export const Route = createFileRoute('/trade-routes')({
  head: () =>
    seo({
      title: 'شبیه‌ساز سفر در راه شاهی و جادهٔ ابریشم',
      description: 'شبیه‌ساز سفر در راه شاهی هخامنشی و جادهٔ ابریشم: محاسبهٔ فرسنگ و روزهای سفر با چاپار یا کاروان، نمایش کاروان‌سراها و کالاهای هر ایستگاه.',
      path: '/trade-routes',
    }),
  component: TradeRoutesPage,
})

function TradeRoutesPage() {
  const [routeId, setRouteId] = useState<TradeRouteId>('royal-road')
  const route = useMemo(() => TRADE_ROUTES.find((r) => r.id === routeId) ?? TRADE_ROUTES[0], [routeId])

  const [fromId, setFromId] = useState<string>(TRADE_ROUTES[0].stops[0].id)
  const [toId, setToId] = useState<string>(TRADE_ROUTES[0].stops[TRADE_ROUTES[0].stops.length - 1].id)
  const [mode, setMode] = useState<TravelMode>('chapar')
  const [focusedStopId, setFocusedStopId] = useState<string>(TRADE_ROUTES[0].stops[0].id)

  const selectRoute = (id: TradeRouteId) => {
    const next = TRADE_ROUTES.find((r) => r.id === id) ?? TRADE_ROUTES[0]
    setRouteId(next.id)
    setFromId(next.stops[0].id)
    setToId(next.stops[next.stops.length - 1].id)
    setFocusedStopId(next.stops[0].id)
  }

  const journey = useMemo(() => calculateJourney(route, fromId, toId, mode), [route, fromId, toId, mode])
  const focusedStop = useMemo(
    () => route.stops.find((s) => s.id === focusedStopId) ?? journey.from,
    [route, focusedStopId, journey.from],
  )

  const activeStopIds = useMemo(() => new Set(journey.stopsPassed.map((s) => s.id)), [journey.stopsPassed])
  const polylinePoints = useMemo(() => route.stops.map((s) => `${s.x},${s.y}`).join(' '), [route.stops])
  const activePolylinePoints = useMemo(
    () => journey.stopsPassed.map((s) => `${s.x},${s.y}`).join(' '),
    [journey.stopsPassed],
  )

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">تجربهٔ تعاملی · کاروان‌سراها و بازرگانی</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">
          شبیه‌ساز سفر در راه شاهی و جادهٔ ابریشم
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          مبدأ و مقصدتان را روی یکی از سه شاهراه بزرگ تاریخ ایران انتخاب کنید و ببینید سفر با چاپار سلطنتی در برابر کاروان تجاری چند روز طول می‌کشید، از کدام کاروان‌سراها می‌گذشت و چه کالاهایی مبادله می‌شد.
        </p>
      </header>

      {/* Route Tabs */}
      <section aria-label="انتخاب شاهراه تاریخی" className="mt-6 flex flex-wrap gap-2" role="tablist">
        {TRADE_ROUTES.map((r) => {
          const active = r.id === route.id
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectRoute(r.id)}
              className={`min-h-11 rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                active
                  ? 'border-gold bg-gold text-night'
                  : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55 hover:text-gold-bright'
              }`}
            >
              {r.title}
            </button>
          )
        })}
      </section>

      {/* Interactive Map + Journey Controls */}
      <section aria-label="نقشه و تنظیمات سفر" className="glass mt-6 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-turquoise-soft">{route.era}</p>
            <h2 className="mt-1 text-2xl font-black text-gold-bright">{route.title}</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-7 text-ivory/80">{route.subtitle}</p>
          </div>

          {/* Mode Toggle */}
          <div className="flex rounded-2xl border border-gold/25 bg-night/60 p-1" role="group" aria-label="شیوهٔ سفر">
            <button
              type="button"
              onClick={() => setMode('chapar')}
              aria-pressed={mode === 'chapar'}
              className={`min-h-10 rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                mode === 'chapar' ? 'bg-gold text-night' : 'text-ivory/80 hover:text-gold-bright'
              }`}
            >
              چاپار سریع ({faNum(route.chaparKmPerDay)} کم/روز)
            </button>
            <button
              type="button"
              onClick={() => setMode('caravan')}
              aria-pressed={mode === 'caravan'}
              className={`min-h-10 rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                mode === 'caravan' ? 'bg-turquoise text-night' : 'text-ivory/80 hover:text-turquoise-soft'
              }`}
            >
              کاروان تجاری ({faNum(route.caravanKmPerDay)} کم/روز)
            </button>
          </div>
        </div>

        {/* Origin & Destination Selectors */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-gold-bright">ایستگاه مبدأ</span>
            <select
              value={fromId}
              onChange={(e) => {
                setFromId(e.target.value)
                setFocusedStopId(e.target.value)
              }}
              className="min-h-11 w-full rounded-xl border border-gold/25 bg-night/80 px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            >
              {route.stops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.modernRegion})
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-gold-bright">ایستگاه مقصد</span>
            <select
              value={toId}
              onChange={(e) => {
                setToId(e.target.value)
                setFocusedStopId(e.target.value)
              }}
              className="min-h-11 w-full rounded-xl border border-gold/25 bg-night/80 px-3 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
            >
              {route.stops.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.modernRegion})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Stylized SVG Route Map */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-gold/20 bg-[#081228]">
          <svg
            viewBox="0 0 820 330"
            className="h-auto w-full select-none"
            role="img"
            aria-label={`نقشهٔ تعاملی ایستگاه‌های ${route.title}`}
          >
            {/* Subtle topographic grid */}
            <g stroke="#d9b45a" strokeOpacity="0.07" strokeWidth="1">
              {[60, 120, 180, 240, 300].map((y) => (
                <line key={y} x1="0" y1={y} x2="820" y2={y} />
              ))}
              {[120, 240, 360, 480, 600, 720].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="330" />
              ))}
            </g>

            {/* Full route line */}
            <polyline
              points={polylinePoints}
              fill="none"
              stroke={route.accentColor}
              strokeOpacity="0.28"
              strokeWidth="4"
              strokeDasharray="8 6"
            />

            {/* Active selected segment */}
            <polyline
              points={activePolylinePoints}
              fill="none"
              stroke={mode === 'chapar' ? '#f2d68b' : '#2ec4b6'}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Clickable Stops */}
            {route.stops.map((stop) => {
              const inJourney = activeStopIds.has(stop.id)
              const isFocused = focusedStop.id === stop.id
              const isEndpoint = stop.id === journey.from.id || stop.id === journey.to.id
              return (
                <g
                  key={stop.id}
                  onClick={() => setFocusedStopId(stop.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`جزئیات ایستگاه ${stop.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setFocusedStopId(stop.id)
                    }
                  }}
                >
                  {isFocused && (
                    <circle cx={stop.x} cy={stop.y} r="16" fill={route.accentColor} fillOpacity="0.22" />
                  )}
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r={isEndpoint ? 9 : 6.5}
                    fill={inJourney ? (mode === 'chapar' ? '#f2d68b' : '#2ec4b6') : '#1c2f59'}
                    stroke="#070d1f"
                    strokeWidth="2.5"
                  />
                  <text
                    x={stop.x}
                    y={stop.y - 14}
                    textAnchor="middle"
                    fill={inJourney ? '#f6efe1' : '#9aa7c2'}
                    fontSize="12"
                    fontWeight={isFocused || isEndpoint ? '900' : '600'}
                  >
                    {stop.name.split(' (')[0]}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Live Journey Stats */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gold/20 bg-night/55 p-4">
            <span className="text-xs text-ivory/65">مسافت به کیلومتر</span>
            <p className="mt-1 text-2xl font-black text-gold-bright">{faNum(journey.distanceKm)} کیلومتر</p>
          </div>
          <div className="rounded-2xl border border-gold/20 bg-night/55 p-4">
            <span className="text-xs text-ivory/65">مسافت به فرسنگ</span>
            <p className="mt-1 text-2xl font-black text-gold-bright">{faNum(journey.distanceFarsang)} فرسنگ</p>
          </div>
          <div className="rounded-2xl border border-turquoise/25 bg-night/55 p-4">
            <span className="text-xs text-ivory/65">
              زمان تخمینی ({mode === 'chapar' ? 'چاپار سریع' : 'کاروان تجاری'})
            </span>
            <p className="mt-1 text-2xl font-black text-turquoise-soft">
              {journey.estimatedDays === 0 ? '۰ روز (یک ایستگاه)' : `${faNum(journey.estimatedDays)} روز`}
            </p>
          </div>
          <div className="rounded-2xl border border-gold/20 bg-night/55 p-4">
            <span className="text-xs text-ivory/65">ایستگاه‌های کلیدی در مسیر</span>
            <p className="mt-1 text-2xl font-black text-ivory">{faNum(journey.stopsPassed.length)} ایستگاه</p>
          </div>
        </div>

        {/* Focused Stop Detail */}
        <div className="mt-5 rounded-2xl border border-gold/30 bg-night/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-turquoise-soft">ایستگاه انتخابی روی نقشه</span>
              <h3 className="mt-0.5 text-lg font-black text-gold-bright">
                {focusedStop.name} — <span className="text-sm font-bold text-ivory/75">{focusedStop.modernRegion}</span>
              </h3>
            </div>
            <span className="rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-xs font-bold text-gold-bright">
              فاصله از مبدأ شاهراه: {faNum(focusedStop.farsangFromStart)} فرسنگ ({faNum(focusedStop.kmFromStart)} کم)
            </span>
          </div>
          <p className="mt-2 text-sm text-ivory/85">
            <strong className="text-gold-bright">کاروان‌سرا و ایستگاه:</strong> {focusedStop.caravanserai}
          </p>
          <p className="mt-1.5 text-sm leading-7 text-ivory/80">{focusedStop.note}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {focusedStop.goods.map((g) => (
              <span
                key={g}
                className="rounded-full border border-turquoise/25 bg-turquoise/10 px-3 py-1 text-xs font-bold text-turquoise-soft"
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Goods, Tolls, Stations & Traveler Quote */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="text-lg font-black text-gold-bright">کالاهای مبادله‌شده در این سفر</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {journey.goodsEncountered.map((g) => (
              <span
                key={g}
                className="rounded-xl border border-gold/25 bg-night/55 px-3 py-1.5 text-xs font-bold text-ivory"
              >
                {g}
              </span>
            ))}
          </div>
          <div className="mt-5 border-t border-gold/15 pt-4 text-sm leading-7 text-ivory/80">
            <p>
              <strong className="text-gold-bright">ایستگاه‌ها:</strong> {route.stationsSummary}
            </p>
            <p className="mt-2">
              <strong className="text-gold-bright">عوارض و راهداری:</strong> {route.tollNote}
            </p>
          </div>
        </div>

        <div className="glass flex flex-col justify-between rounded-3xl p-5 sm:p-6">
          <div>
            <span className="inline-block rounded-full border border-gold/30 bg-gold/10 px-3 py-0.5 text-xs font-bold text-gold-bright">
              روایت سفرنامه‌نویسان
            </span>
            <blockquote className="mt-3 border-r-2 border-gold pr-4 text-base font-bold leading-8 text-ivory">
              «{route.quote.text}»
            </blockquote>
            <p className="mt-3 text-xs font-bold text-turquoise-soft">{route.quote.author}</p>
            <p className="text-xs text-ivory/65">{route.quote.work}</p>
          </div>

          <div className="mt-5 border-t border-gold/15 pt-4">
            <h3 className="text-xs font-bold text-gold-bright">منابع</h3>
            <ul className="mt-1.5 space-y-1 text-xs text-ivory/70">
              {route.sources.map((src) => (
                <li key={src}>• {src}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  )
}
