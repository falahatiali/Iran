import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { IRAN_CAPITALS } from '../../data/capitals'
import { loadDoor } from '../../data/doors/load'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/capitals/')({
  loader: async () => ({ door: await loadDoor('capitals') }),
  head: ({ loaderData: d }) =>
    d
      ? seo({
          title: 'اطلس زندهٔ پایتخت‌های ایران — از شوش و پاسارگاد تا اصفهان و تهران',
          description:
            'اطلس تعاملی نوزده پایتخت تاریخی ایران از شوش، هگمتانه، پاسارگاد و تیسفون تا بخارا، نیشابور، تبریز، اصفهان، شیراز و تهران با اسلایدر زمان.',
          path: d.door.path,
        })
      : {},
  component: CapitalsAtlasPage,
})

function CapitalsAtlasPage() {
  const { door } = Route.useLoaderData()
  const [activeIndex, setActiveIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const activeCapital = IRAN_CAPITALS[activeIndex]
  const prevCapital = activeIndex > 0 ? IRAN_CAPITALS[activeIndex - 1] : null

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= IRAN_CAPITALS.length - 1) {
          setPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 2200)
    return () => window.clearInterval(timer)
  }, [playing])

  const trailPoints = IRAN_CAPITALS.slice(0, activeIndex + 1)
    .map((c) => `${c.x},${c.y}`)
    .join(' ')

  return (
    <div dir="rtl">
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
          <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
            جغرافیای قدرت و شهرسازی · ۴۷۰۰ سال جابه‌جایی پایتخت
          </p>
          <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
            اطلس زندهٔ پایتخت‌های ایران
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
            اسلایدر زمان را بکشید یا دکمهٔ پخش را بزنید تا ببینید مرکز سیاسی و اقتصادی ایران چگونه از شوش و انشان و
            هگمتانه تا پاسارگاد، تیسفون، بخارا، نیشابور، تبریز، اصفهان، شیراز و تهران جابه‌جا شد و چرا هر دودمان
            پایتخت خود را در آن نقطه برگزید.
          </p>

          <div className="mt-6 rounded-2xl border border-gold/20 bg-canvas/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="capitals-play-btn"
                  onClick={() => {
                    if (activeIndex >= IRAN_CAPITALS.length - 1) setActiveIndex(0)
                    setPlaying((p) => !p)
                  }}
                  className="rounded-xl bg-gold px-4 py-2 text-xs font-extrabold text-night transition hover:bg-gold-bright"
                >
                  {playing ? 'توقف سفر' : 'پخش سفر پایتخت‌ها'}
                </button>
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => {
                    setPlaying(false)
                    setActiveIndex((i) => Math.max(0, i - 1))
                  }}
                  className="rounded-xl border border-ink/20 px-3 py-2 text-xs font-bold text-ink disabled:opacity-40"
                >
                  قبلی
                </button>
                <button
                  type="button"
                  data-testid="capitals-next-btn"
                  disabled={activeIndex === IRAN_CAPITALS.length - 1}
                  onClick={() => {
                    setPlaying(false)
                    setActiveIndex((i) => Math.min(IRAN_CAPITALS.length - 1, i + 1))
                  }}
                  className="rounded-xl border border-ink/20 px-3 py-2 text-xs font-bold text-ink disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
              <div className="text-xs font-bold text-gold">
                پایتخت {activeIndex + 1} از {IRAN_CAPITALS.length}:{' '}
                <span className="text-ink" data-testid="active-capital-name">
                  {activeCapital.name}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="capitals-slider" className="sr-only">
                اسلایدر زمانی پایتخت‌های ایران
              </label>
              <input
                id="capitals-slider"
                data-testid="capitals-slider"
                type="range"
                min={0}
                max={IRAN_CAPITALS.length - 1}
                value={activeIndex}
                onChange={(e) => {
                  setPlaying(false)
                  setActiveIndex(Number(e.target.value))
                }}
                className="w-full accent-gold"
              />
              <div className="mt-1 flex justify-between text-[11px] text-ink-soft">
                <span>شوش (۲۷۰۰ پ.م.)</span>
                <span>تیسفون و بخارا</span>
                <span>اصفهان صفوی</span>
                <span>تهران (امروز)</span>
              </div>
            </div>
          </div>
        </header>

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-gold/25 bg-[#0b152a] p-3 shadow-lg">
              <svg
                viewBox="0 0 720 460"
                role="img"
                aria-label={`نقشهٔ پایتخت‌های ایران — پایتخت فعال: ${activeCapital.name}`}
                className="h-auto w-full rounded-2xl"
              >
                <defs>
                  <radialGradient id="realm-halo" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#d9b45a" stopOpacity="0.34" />
                    <stop offset="70%" stopColor="#2ec4b6" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#0b152a" stopOpacity="0" />
                  </radialGradient>
                  <pattern id="atlas-grid" width="36" height="36" patternUnits="userSpaceOnUse">
                    <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#9be7df" strokeOpacity="0.06" strokeWidth="1" />
                  </pattern>
                </defs>

                <rect width="720" height="460" fill="#0b152a" />
                <rect width="720" height="460" fill="url(#atlas-grid)" />

                <path
                  d="M275,20 C315,24 352,48 362,88 C370,122 396,136 378,154 C350,162 292,158 276,138 C262,118 258,52 275,20 Z"
                  fill="#113254"
                  stroke="#2ec4b6"
                  strokeOpacity="0.4"
                  strokeWidth="1.4"
                />
                <text x="322" y="96" textAnchor="middle" fill="#9be7df" fontSize="11" fontWeight="700">
                  دریای کاسپین
                </text>

                <path
                  d="M195,332 C240,348 286,374 345,392 C398,408 440,398 488,412 C545,428 615,430 680,420 L680,460 L190,460 Z"
                  fill="#113254"
                  stroke="#2ec4b6"
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                />
                <text x="355" y="424" textAnchor="middle" fill="#9be7df" fontSize="12" fontWeight="700">
                  خلیج فارس
                </text>
                <text x="565" y="442" textAnchor="middle" fill="#9be7df" fontSize="11" fontWeight="600">
                  دریای مکران (عمان)
                </text>

                <path
                  d="M112,118 L188,88 L266,115 L278,150 L375,152 L448,130 L565,90 L648,118 L636,248 L602,374 L486,404 L388,386 L284,358 L216,320 L146,274 L128,195 Z"
                  fill="#16233d"
                  fillOpacity="0.72"
                  stroke="#d9b45a"
                  strokeOpacity="0.28"
                  strokeWidth="1.5"
                />

                <path
                  d="M235,158 Q335,152 448,158"
                  fill="none"
                  stroke="#d9b45a"
                  strokeOpacity="0.22"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M198,168 Q265,255 348,348"
                  fill="none"
                  stroke="#d9b45a"
                  strokeOpacity="0.22"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                <circle
                  cx={activeCapital.x}
                  cy={activeCapital.y}
                  r={activeCapital.haloRadius}
                  fill="url(#realm-halo)"
                />

                {activeIndex > 0 && (
                  <polyline
                    points={trailPoints}
                    fill="none"
                    stroke="#d9b45a"
                    strokeOpacity="0.45"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                  />
                )}

                {prevCapital && (
                  <line
                    x1={prevCapital.x}
                    y1={prevCapital.y}
                    x2={activeCapital.x}
                    y2={activeCapital.y}
                    stroke="#2ec4b6"
                    strokeWidth="2.6"
                  />
                )}

                {IRAN_CAPITALS.map((cap, idx) => {
                  const isActive = idx === activeIndex
                  const visited = idx < activeIndex
                  return (
                    <g
                      key={cap.id}
                      onClick={() => {
                        setPlaying(false)
                        setActiveIndex(idx)
                      }}
                      className="cursor-pointer"
                    >
                      {isActive && (
                        <circle
                          cx={cap.x}
                          cy={cap.y}
                          r="16"
                          fill="none"
                          stroke="#f2d68b"
                          strokeWidth="2"
                          strokeOpacity="0.7"
                        />
                      )}
                      <circle
                        cx={cap.x}
                        cy={cap.y}
                        r={isActive ? 7.5 : visited ? 4.8 : 3.8}
                        fill={isActive ? '#f2d68b' : visited ? '#2ec4b6' : '#94a3b8'}
                        stroke="#070d1f"
                        strokeWidth="1.5"
                      />
                      {(isActive || idx % 3 === 0) && (
                        <text
                          x={cap.x}
                          y={cap.y - (isActive ? 13 : 9)}
                          textAnchor="middle"
                          fill={isActive ? '#fef3c7' : '#cbd5e1'}
                          fontSize={isActive ? '12.5' : '9.5'}
                          fontWeight={isActive ? '800' : '500'}
                        >
                          {cap.name.split(' (')[0]}
                        </text>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          <article
            data-testid="active-capital-card"
            className="flex flex-col justify-between rounded-3xl border border-gold/25 bg-surface/85 p-6 lg:col-span-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
                  {activeCapital.period}
                </span>
                <span className="rounded-full border border-ink/15 px-2.5 py-0.5 text-[11px] text-ink-soft">
                  قطعیت تاریخ: {activeCapital.dateCertainty}
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-ink">{activeCapital.name}</h2>
              <p className="mt-1 text-xs font-semibold text-turquoise">
                نام تاریخی: {activeCapital.historicalName} · منطقه: {activeCapital.region}
              </p>

              <div className="mt-3">
                <Link
                  to="/dynasty/$slug"
                  params={{ slug: activeCapital.dynastySlug }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-bold text-gold transition hover:bg-gold/20"
                >
                  دودمان: {activeCapital.dynastyName} ←
                </Link>
              </div>

              <div className="mt-5 space-y-3 text-xs leading-6 sm:text-sm">
                <div className="rounded-2xl border border-ink/12 bg-canvas/65 p-3.5">
                  <p className="font-extrabold text-gold">چرا این شهر پایتخت شد؟</p>
                  <p className="mt-1 text-ink-soft">{activeCapital.strategicReason}</p>
                </div>
                <div className="rounded-2xl border border-ink/12 bg-canvas/65 p-3.5">
                  <p className="font-extrabold text-turquoise">نقش اقتصادی و بازرگانی</p>
                  <p className="mt-1 text-ink-soft">{activeCapital.economicRole}</p>
                </div>
                <div className="rounded-2xl border border-ink/12 bg-canvas/65 p-3.5">
                  <p className="font-extrabold text-ink">یادمان‌های ماندگار</p>
                  <ul className="mt-1.5 list-disc space-y-1 pr-4 text-ink-soft">
                    {activeCapital.monuments.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-ink/10 pt-3 text-[11px] leading-5 text-ink-soft">
              <p className="font-semibold text-ink">شواهد تاریخی: {activeCapital.historicalEvidence}</p>
              <p className="mt-1">منبع: {activeCapital.source}</p>
            </div>
          </article>
        </div>

        <div className="rounded-3xl border border-ink/15 bg-surface/75 p-6">
          <h2 className="text-lg font-extrabold text-ink">فهرست زمانی نوزده پایتخت ایران</h2>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {IRAN_CAPITALS.map((cap, idx) => {
              const active = idx === activeIndex
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => {
                    setPlaying(false)
                    setActiveIndex(idx)
                  }}
                  className={`rounded-2xl border p-3 text-right transition ${
                    active
                      ? 'border-gold bg-gold/15'
                      : 'border-ink/12 bg-canvas/60 hover:border-gold/40'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-gold">
                    <span>{cap.order}. {cap.period}</span>
                  </div>
                  <p className="mt-1 text-sm font-extrabold text-ink">{cap.name}</p>
                  <p className="mt-0.5 text-[11px] text-ink-soft">{cap.dynastyName}</p>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section
        aria-label="پرونده‌های تفصیلی پایتخت‌ها"
        className="mx-auto max-w-6xl px-4 pt-2 pb-12 sm:px-6 lg:px-8"
      >
        <div className="rounded-3xl border border-ink/15 bg-surface/75 p-6">
          <p className="text-xs font-bold text-gold">{door.kicker}</p>
          <h2 className="mt-1 text-xl font-extrabold text-ink">پرونده‌های تفصیلی پایتخت‌ها</h2>
          <p className="mt-1 text-xs leading-6 text-ink-soft sm:text-sm">{door.lede.replace('{n}', String(door.entries.length))}</p>
          <div className="dr-list mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {door.entries.map((entry) => (
              <Link
                key={entry.slug}
                to="/capitals/$slug"
                params={{ slug: entry.slug }}
                className="rounded-2xl border border-ink/12 bg-canvas/65 p-4 transition hover:border-gold/50"
              >
                <p className="text-sm font-extrabold text-ink">{entry.name}</p>
                <p className="mt-1 text-xs text-ink-soft">{entry.line}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
