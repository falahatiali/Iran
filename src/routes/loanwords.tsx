import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  IRAN_MAP_ORIGIN,
  LOANWORDS,
  LOANWORD_ROUTES,
  type LoanwordEntry,
  type LoanwordLanguage,
  type LoanwordRouteId,
} from '../data/loanwords'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

const ALL_LANGUAGES: readonly LoanwordLanguage[] = [
  'انگلیسی',
  'عربی',
  'ترکی',
  'هندی و اردو',
  'فرانسوی و اروپایی',
  'روسی',
  'یونانی',
  'چینی',
]

export const Route = createFileRoute('/loanwords')({
  head: () =>
    seo({
      title: 'اطلس جهانی واژه‌های فارسی — از پردیس تا شاه‌مات',
      description: 'اطلس جهانی واژه‌های فارسی: نقشهٔ تعاملی و فهرست مستند بیش از ۴۰ واژهٔ ایرانی در انگلیسی، عربی، ترکی، هندی، روسی و چینی با ریشه و منبع.',
      path: '/loanwords',
    }),
  component: LoanwordsPage,
})

function LoanwordsPage() {
  const [selectedRoute, setSelectedRoute] = useState<LoanwordRouteId | 'all'>('all')
  const [selectedLang, setSelectedLang] = useState<LoanwordLanguage | 'همه'>('همه')
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const routeCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const w of LOANWORDS) counts[w.route] = (counts[w.route] ?? 0) + 1
    return counts
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return LOANWORDS.filter((w) => {
      if (selectedRoute !== 'all' && w.route !== selectedRoute) return false
      if (selectedLang !== 'همه' && !w.targets.some((t) => t.language === selectedLang)) return false
      if (!q) return true
      const hay = [
        w.persian,
        w.romanized,
        w.ancientRoot,
        w.story,
        w.era,
        ...w.targets.map((t) => `${t.language} ${t.word}`),
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [selectedRoute, selectedLang, query])

  const activeRouteInfo = selectedRoute === 'all' ? null : LOANWORD_ROUTES.find((r) => r.id === selectedRoute) ?? null

  const copyCard = async (entry: LoanwordEntry) => {
    const targetsText = entry.targets.map((t) => `${t.language}: ${t.word}`).join(' | ')
    const text = `واژهٔ «${entry.persian}» (ریشه: ${entry.ancientRoot}) ← ${targetsText}\n${entry.story}\nمنبع: ${entry.source}\nhttps://iiraan.com/loanwords`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(entry.id)
      window.setTimeout(() => setCopiedId((prev) => (prev === entry.id ? null : prev)), 2200)
    } catch {
      setCopiedId(null)
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">فرهنگ و زبان · نقشهٔ تعاملی</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">اطلس جهانی واژه‌های فارسی</h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          صدها واژهٔ ایرانی از راه جادهٔ ابریشم، یونان باستان، جهان عرب و اندلس، عثمانی، هند گورکانی و قفقاز به زبان‌های جهان سفر کرده‌اند. روی هر مسیر در نقشه کلیک کنید تا واژه‌های همان مسیر را ببینید.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-xs text-ivory/80">
          <span className="rounded-full border border-gold/25 bg-night/45 px-3 py-1.5">
            تعداد واژه‌های مستند: <strong className="text-gold-bright">{faNum(LOANWORDS.length)}</strong>
          </span>
          <span className="rounded-full border border-turquoise/25 bg-night/45 px-3 py-1.5">
            مسیرهای تاریخی انتقال: <strong className="text-turquoise-soft">{faNum(LOANWORD_ROUTES.length)}</strong>
          </span>
        </div>
      </header>

      {/* Interactive Stylized World Route Map */}
      <section aria-label="نقشهٔ مسیرهای انتقال واژه‌های فارسی" className="glass mt-6 rounded-3xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <h2 className="text-base font-black text-gold-bright sm:text-lg">
            نقشهٔ مسیرهای انتقال از فلات ایران به جهان
          </h2>
          {selectedRoute !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedRoute('all')}
              className="min-h-9 rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-bold text-gold-bright hover:bg-gold hover:text-night"
            >
              نمایش همهٔ مسیرها
            </button>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gold/20 bg-[#081228]">
          <svg
            viewBox="0 0 800 360"
            className="h-auto w-full select-none"
            role="img"
            aria-label="نقشهٔ تعاملی مسیرهای انتقال واژه‌های فارسی از ایران به اروپا، جهان عرب، آناتولی، هند، روسیه و چین"
          >
            {/* Subtle stylized continent silhouettes */}
            <g fill="#12244c" stroke="#d9b45a" strokeOpacity="0.14" strokeWidth="1">
              {/* Europe */}
              <path d="M195,95 L265,78 L345,88 L385,125 L360,158 L280,155 L215,152 Z" />
              {/* Russia / North Eurasia */}
              <path d="M350,78 L520,62 L670,78 L705,132 L540,145 L395,135 Z" />
              {/* Anatolia & Middle East */}
              <path d="M355,158 L445,155 L460,210 L420,255 L345,255 L320,205 Z" />
              {/* Iran Plateau highlight */}
              <path d="M442,175 L510,172 L526,225 L482,250 L442,232 Z" fill="#1d3566" stroke="#d9b45a" strokeOpacity="0.5" />
              {/* Africa / Arab-Andalus arc */}
              <path d="M235,205 L350,210 L385,305 L285,320 L215,260 Z" />
              {/* India / South Asia */}
              <path d="M530,210 L615,215 L605,300 L562,320 L525,265 Z" />
              {/* East Asia / China */}
              <path d="M615,145 L745,145 L765,240 L670,255 L615,215 Z" />
            </g>

            {/* Route Arcs */}
            {LOANWORD_ROUTES.map((r) => {
              const active = selectedRoute === 'all' || selectedRoute === r.id
              const isSelected = selectedRoute === r.id
              const d = `M ${IRAN_MAP_ORIGIN.x} ${IRAN_MAP_ORIGIN.y} Q ${r.ctrlX} ${r.ctrlY} ${r.toX} ${r.toY}`
              return (
                <g
                  key={r.id}
                  onClick={() => setSelectedRoute((prev) => (prev === r.id ? 'all' : r.id))}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`فیلتر مسیر ${r.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedRoute((prev) => (prev === r.id ? 'all' : r.id))
                    }
                  }}
                >
                  <path
                    d={d}
                    fill="none"
                    stroke={r.color}
                    strokeWidth={isSelected ? 4 : 2.2}
                    strokeOpacity={active ? 0.95 : 0.22}
                    strokeDasharray={isSelected ? undefined : '6 5'}
                  />
                  <circle
                    cx={r.toX}
                    cy={r.toY}
                    r={isSelected ? 10 : 7}
                    fill={r.color}
                    fillOpacity={active ? 0.95 : 0.3}
                    stroke="#070d1f"
                    strokeWidth="2"
                  />
                  <text
                    x={r.toX}
                    y={r.toY - 14}
                    textAnchor="middle"
                    fill="#f6efe1"
                    fillOpacity={active ? 1 : 0.45}
                    fontSize="11"
                    fontWeight="700"
                  >
                    {r.title.split(' و ')[0]} ({faNum(routeCounts[r.id] ?? 0)})
                  </text>
                </g>
              )
            })}

            {/* Iran Origin Pulse */}
            <circle cx={IRAN_MAP_ORIGIN.x} cy={IRAN_MAP_ORIGIN.y} r="14" fill="#d9b45a" fillOpacity="0.22" />
            <circle cx={IRAN_MAP_ORIGIN.x} cy={IRAN_MAP_ORIGIN.y} r="7" fill="#f2d68b" stroke="#070d1f" strokeWidth="2" />
            <text
              x={IRAN_MAP_ORIGIN.x}
              y={IRAN_MAP_ORIGIN.y + 24}
              textAnchor="middle"
              fill="#f2d68b"
              fontSize="13"
              fontWeight="900"
            >
              ایران
            </text>
          </svg>
        </div>

        {activeRouteInfo && (
          <div className="mt-4 rounded-2xl border border-gold/30 bg-night/60 p-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-gold-bright">{activeRouteInfo.title}</strong>
              <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs text-gold-bright">
                {activeRouteInfo.eraSpan}
              </span>
            </div>
            <p className="mt-1.5 leading-7 text-ivory/80">{activeRouteInfo.summary}</p>
          </div>
        )}
      </section>

      {/* Filters & Search */}
      <section aria-label="فیلتر و جست‌وجوی واژه‌ها" className="mt-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="block flex-1">
            <span className="sr-only">جست‌وجوی واژه به فارسی یا لاتین</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو به فارسی یا لاتین (مثلاً پردیس، Paradise، شاه‌مات، Bazaar، زعفران)..."
              className="min-h-11 w-full rounded-2xl border border-gold/25 bg-night/60 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold focus:outline-none"
            />
          </label>
          <div className="text-xs text-ivory/70">
            نتیجه: <strong className="text-gold-bright">{faNum(filtered.length)}</strong> واژه
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedRoute('all')}
            className={`min-h-9 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
              selectedRoute === 'all'
                ? 'border-gold bg-gold text-night'
                : 'border-gold/20 bg-night/40 text-ivory/80 hover:border-gold/50'
            }`}
          >
            همهٔ مسیرها ({faNum(LOANWORDS.length)})
          </button>
          {LOANWORD_ROUTES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRoute(r.id)}
              className={`min-h-9 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                selectedRoute === r.id
                  ? 'border-gold bg-gold text-night'
                  : 'border-gold/20 bg-night/40 text-ivory/80 hover:border-gold/50'
              }`}
            >
              {r.title} ({faNum(routeCounts[r.id] ?? 0)})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-ivory/60">زبان مقصد:</span>
          {(['همه', ...ALL_LANGUAGES] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setSelectedLang(lang)}
              className={`min-h-9 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                selectedLang === lang
                  ? 'border-turquoise bg-turquoise text-night'
                  : 'border-turquoise/20 bg-night/40 text-ivory/75 hover:border-turquoise/50'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </section>

      {/* Word Cards */}
      <section aria-label="فهرست واژه‌های فارسی در زبان‌های جهان" className="mt-6 grid gap-4 md:grid-cols-2">
        {filtered.map((w) => {
          const routeInfo = LOANWORD_ROUTES.find((r) => r.id === w.route)
          return (
            <article
              key={w.id}
              className="glass flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-gold/45"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-black text-gold-bright">{w.persian}</h3>
                    <p className="mt-0.5 text-xs text-ivory/65" dir="ltr">
                      {w.romanized} · <span className="text-turquoise-soft">{w.ancientRoot}</span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full border border-gold/25 bg-gold/10 px-2.5 py-1 text-[0.7rem] font-bold text-gold-bright">
                    {w.era}
                  </span>
                </div>

                <p className="mt-2 text-xs text-ivory/65">ریشهٔ کهن: {w.ancientStage}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {w.targets.map((t) => (
                    <span
                      key={`${t.language}-${t.word}`}
                      className="rounded-xl border border-turquoise/25 bg-turquoise/10 px-2.5 py-1 text-xs text-ivory"
                    >
                      <strong className="text-turquoise-soft">{t.language}:</strong>{' '}
                      <span dir="ltr" className="inline-block font-bold">
                        {t.word}
                      </span>
                    </span>
                  ))}
                </div>

                <p className="mt-3 text-sm leading-7 text-ivory/85">{w.story}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gold/15 pt-3 text-[0.72rem] text-ivory/60">
                <div>
                  <span className="block text-ivory/75">مسیر: {routeInfo?.title}</span>
                  <span className="block">منبع: {w.source}</span>
                </div>
                <button
                  type="button"
                  onClick={() => void copyCard(w)}
                  className="min-h-9 rounded-lg border border-gold/30 px-3 py-1 text-xs font-bold text-gold-bright hover:bg-gold/10"
                >
                  {copiedId === w.id ? 'کپی شد ✓' : 'کپی و اشتراک'}
                </button>
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
