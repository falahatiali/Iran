import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  COIN_ERA_LABELS,
  COIN_METAL_LABELS,
  MUSEUM_COINS,
  calculateCoinBullion,
  type CoinEraGroup,
  type CoinMetal,
  type MuseumCoin,
} from '../data/coins/museum'
import { CoinsPage } from '../components/coins/CoinsPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/coins')({
  head: () =>
    seo({
      title: 'موزهٔ تعاملی سکه و مُهر ایران: از دریک هخامنشی تا تومان قاجار',
      description: 'موزهٔ تعاملی ۱۲ سکهٔ تاریخی ایران از دریک هخامنشی و دراخم ساسانی تا دینار سامانی، عباسی صفوی و تومان قاجار با نمای دوطرفه و محاسبه‌گر عیار و وزن.',
      path: '/coins',
    }),
  component: InteractiveCoinsMuseumPage,
})

const CERTAINTY_BADGE: Record<MuseumCoin['dateCertainty'], { label: string; cls: string }> = {
  exact: { label: 'تاریخ مستند', cls: 'border-emerald-400/40 bg-emerald-500/10 text-emerald-300' },
  approximate: { label: 'تاریخ تقریبی', cls: 'border-amber-400/40 bg-amber-500/10 text-amber-200' },
  disputed: { label: 'مورد اختلاف', cls: 'border-rose-400/40 bg-rose-500/10 text-rose-200' },
}

function CoinArtwork({
  coin,
  side,
  activeHotspotId,
  onSelectHotspot,
}: {
  coin: MuseumCoin
  side: 'obverse' | 'reverse'
  activeHotspotId: string | null
  onSelectHotspot: (id: string) => void
}) {
  const isGold = coin.metal === 'gold'
  const gradId = `coin-grad-${coin.id}-${side}`
  const rimColor = isGold ? '#f7dc88' : '#e6eef7'
  const engraveColor = isGold ? '#52380c' : '#2d3748'
  const highlightColor = isGold ? '#fff3c4' : '#ffffff'

  const sideHotspots = coin.hotspots.filter((h) => h.side === side)

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px] select-none">
      <svg
        viewBox="0 0 240 240"
        className="h-full w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)]"
        role="img"
        aria-label={`${coin.name} — ${side === 'obverse' ? 'روی سکه' : 'پشت سکه'}`}
      >
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={isGold ? '#fff2b2' : '#f8fafc'} />
            <stop offset="38%" stopColor={isGold ? '#deb14c' : '#cbd5e1'} />
            <stop offset="78%" stopColor={isGold ? '#a8771f' : '#94a3b8'} />
            <stop offset="100%" stopColor={isGold ? '#6d4b0f' : '#475569'} />
          </radialGradient>
        </defs>

        {/* Outer metallic flan */}
        <circle cx="120" cy="120" r="110" fill={`url(#${gradId})`} stroke={rimColor} strokeWidth="3.5" />
        {/* Beaded rim */}
        <circle
          cx="120"
          cy="120"
          r="98"
          fill="none"
          stroke={engraveColor}
          strokeWidth="2.5"
          strokeDasharray="3 5"
          strokeOpacity="0.72"
        />
        <circle
          cx="120"
          cy="120"
          r="90"
          fill="none"
          stroke={highlightColor}
          strokeWidth="1"
          strokeOpacity="0.45"
        />

        {/* Obverse motifs */}
        {side === 'obverse' && coin.obverseMotif === 'archer' && (
          <g fill="none" stroke={engraveColor} strokeLinecap="round" strokeLinejoin="round">
            {/* Kneeling Achaemenid archer silhouette */}
            <path d="M108 66 L114 54 L120 62 L126 54 L132 66 Z" fill={engraveColor} fillOpacity="0.82" />
            <circle cx="120" cy="78" r="11" fill={engraveColor} fillOpacity="0.85" />
            <path d="M106 94 Q120 88 134 96 L138 138 L102 142 Z" fill={engraveColor} fillOpacity="0.82" />
            <path d="M108 142 L94 166 L114 166" strokeWidth="7" />
            <path d="M130 140 L146 164 L132 172" strokeWidth="7" />
            {/* Bow and spear */}
            <path d="M84 82 Q66 116 84 150" strokeWidth="4.5" />
            <line x1="84" y1="84" x2="84" y2="148" strokeWidth="1.5" />
            <line x1="150" y1="74" x2="142" y2="170" strokeWidth="3.5" />
            <polygon points="150,66 145,78 155,78" fill={engraveColor} />
          </g>
        )}

        {side === 'obverse' && coin.obverseMotif === 'parthian-bust' && (
          <g fill="none" stroke={engraveColor} strokeLinecap="round" strokeLinejoin="round">
            <path d="M104 72 Q122 58 142 74 Q146 98 138 118 Q128 132 114 130 Q100 124 98 106 Q96 86 104 72 Z" fill={engraveColor} fillOpacity="0.82" />
            {/* Royal diadem ribbons */}
            <path d="M100 84 Q124 76 144 86" stroke={highlightColor} strokeWidth="3.5" />
            <path d="M142 86 Q158 96 154 114" strokeWidth="3" />
            <path d="M142 90 Q162 104 162 120" strokeWidth="2.5" />
            {/* Beard and royal robe */}
            <path d="M100 116 Q104 142 120 146 Q134 142 136 124" fill={engraveColor} fillOpacity="0.85" />
            <path d="M84 174 Q120 146 156 174" fill={engraveColor} fillOpacity="0.8" />
          </g>
        )}

        {side === 'obverse' && (coin.obverseMotif === 'ardashir-crown' || coin.obverseMotif === 'winged-crown') && (
          <g fill="none" stroke={engraveColor} strokeLinecap="round" strokeLinejoin="round">
            {/* Sasanian Korymbos or Winged Crown */}
            <circle cx="120" cy="60" r="13" fill={engraveColor} fillOpacity="0.85" />
            {coin.obverseMotif === 'winged-crown' && (
              <>
                <path d="M106 66 Q82 54 74 72 Q88 76 104 76" fill={engraveColor} fillOpacity="0.72" />
                <path d="M134 66 Q158 54 166 72 Q152 76 136 76" fill={engraveColor} fillOpacity="0.72" />
              </>
            )}
            <path d="M98 78 L142 78 L138 90 L102 90 Z" fill={engraveColor} fillOpacity="0.85" />
            {/* Profile bust */}
            <path d="M104 90 Q122 86 138 94 Q142 114 134 130 Q122 140 108 134 Q100 120 104 90 Z" fill={engraveColor} fillOpacity="0.82" />
            <path d="M84 172 Q120 142 156 172" fill={engraveColor} fillOpacity="0.82" />
            {/* Crescent & star ornaments on rim */}
            <circle cx="120" cy="36" r="4" fill={engraveColor} />
            <circle cx="204" cy="120" r="4" fill={engraveColor} />
            <circle cx="36" cy="120" r="4" fill={engraveColor} />
          </g>
        )}

        {side === 'obverse' && coin.obverseMotif === 'kufic-ring' && (
          <g fill="none" stroke={engraveColor}>
            <circle cx="120" cy="120" r="76" strokeWidth="1.8" />
            <circle cx="120" cy="120" r="56" strokeWidth="1.4" strokeDasharray="6 4" />
            {/* Geometric Kufic-style calligraphic bands */}
            <text x="120" y="96" textAnchor="middle" fill={engraveColor} fontSize="14" fontWeight="700" fontFamily="Vazirmatn, sans-serif">
              {coin.dynastyName}
            </text>
            <line x1="78" y1="110" x2="162" y2="110" strokeWidth="2.4" />
            <text x="120" y="130" textAnchor="middle" fill={engraveColor} fontSize="13" fontWeight="700" fontFamily="Vazirmatn, sans-serif">
              {coin.rulerName.split(' ')[0]}
            </text>
            <line x1="88" y1="142" x2="152" y2="142" strokeWidth="2" />
            <text x="120" y="160" textAnchor="middle" fill={engraveColor} fontSize="11" fontFamily="Vazirmatn, sans-serif">
              {coin.mintCity.split('،')[0]}
            </text>
          </g>
        )}

        {side === 'obverse' && coin.obverseMotif === 'nastaliq-cartouche' && (
          <g fill="none" stroke={engraveColor}>
            {/* Safavid / Afsharid ornamental cartouche */}
            <path d="M120 50 L176 90 L176 150 L120 190 L64 150 L64 90 Z" strokeWidth="2.2" fill={engraveColor} fillOpacity="0.08" />
            <path d="M120 62 L164 96 L164 144 L120 178 L76 144 L76 96 Z" strokeWidth="1.2" strokeDasharray="4 3" />
            <text x="120" y="108" textAnchor="middle" fill={engraveColor} fontSize="14" fontWeight="800" fontFamily="Vazirmatn, sans-serif">
              {coin.name.split(' ')[0]} {coin.name.split(' ')[1] ?? ''}
            </text>
            <text x="120" y="132" textAnchor="middle" fill={engraveColor} fontSize="12" fontWeight="700" fontFamily="Vazirmatn, sans-serif">
              {coin.rulerName}
            </text>
            <text x="120" y="154" textAnchor="middle" fill={engraveColor} fontSize="11" fontFamily="Vazirmatn, sans-serif">
              {coin.periodLabel.split('(')[0]}
            </text>
          </g>
        )}

        {side === 'obverse' && coin.obverseMotif === 'lion-sun' && (
          <g fill="none" stroke={engraveColor} strokeLinecap="round" strokeLinejoin="round">
            {/* Radiant Sun */}
            <circle cx="120" cy="96" r="20" fill={engraveColor} fillOpacity="0.22" strokeWidth="2.2" />
            {[0, 30, 60, 90, 120, 150, 180].map((deg) => {
              const rad = ((deg + 180) * Math.PI) / 180
              return (
                <line
                  key={deg}
                  x1={120 + Math.cos(rad) * 23}
                  y1={96 + Math.sin(rad) * 23}
                  x2={120 + Math.cos(rad) * 34}
                  y2={96 + Math.sin(rad) * 34}
                  strokeWidth="2"
                />
              )
            })}
            {/* Stylized Lion body & sword */}
            <path d="M84 146 Q102 114 134 118 Q154 122 156 146 L146 164 L136 146 L104 146 L94 164 Z" fill={engraveColor} fillOpacity="0.82" />
            <line x1="146" y1="120" x2="162" y2="86" strokeWidth="3.5" />
            {/* Wreath */}
            <path d="M64 142 Q76 178 120 184 Q164 178 176 142" strokeWidth="3" strokeDasharray="6 4" />
          </g>
        )}

        {/* Reverse motifs */}
        {side === 'reverse' && coin.reverseMotif === 'incuse-punch' && (
          <g>
            <rect
              x="76"
              y="68"
              width="88"
              height="104"
              rx="10"
              fill={engraveColor}
              fillOpacity="0.45"
              stroke={engraveColor}
              strokeWidth="3"
            />
            <rect
              x="88"
              y="82"
              width="64"
              height="76"
              rx="6"
              fill={engraveColor}
              fillOpacity="0.28"
            />
            <path d="M96 96 L144 108 L104 134 L142 146" fill="none" stroke={highlightColor} strokeOpacity="0.35" strokeWidth="2.5" />
          </g>
        )}

        {side === 'reverse' && coin.reverseMotif === 'seated-archer' && (
          <g fill="none" stroke={engraveColor} strokeLinecap="round" strokeLinejoin="round">
            <rect x="66" y="66" width="108" height="108" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="122" cy="92" r="9" fill={engraveColor} fillOpacity="0.85" />
            <path d="M114 104 L132 104 L136 140 L108 140 Z" fill={engraveColor} fillOpacity="0.82" />
            <path d="M110 140 L94 156" strokeWidth="5" />
            <path d="M96 106 Q80 120 96 138" strokeWidth="3.5" />
            <text x="120" y="58" textAnchor="middle" fill={engraveColor} fontSize="10" fontWeight="700">
              ΒΑΣΙΛΕΩΣ ΜΕΓΑΛΟΥ
            </text>
            <text x="120" y="192" textAnchor="middle" fill={engraveColor} fontSize="10" fontWeight="700">
              ΑΡΣΑΚΟΥ
            </text>
          </g>
        )}

        {side === 'reverse' && coin.reverseMotif === 'fire-altar' && (
          <g fill="none" stroke={engraveColor} strokeLinecap="round" strokeLinejoin="round">
            {/* Fire altar pedestal */}
            <rect x="96" y="158" width="48" height="12" fill={engraveColor} fillOpacity="0.85" />
            <rect x="112" y="108" width="16" height="50" fill={engraveColor} fillOpacity="0.82" />
            <rect x="94" y="98" width="52" height="10" fill={engraveColor} fillOpacity="0.85" />
            {/* Flame */}
            <path d="M120 62 Q134 78 128 96 L112 96 Q106 78 120 62 Z" fill={engraveColor} fillOpacity="0.72" />
            {/* Two attendants */}
            <line x1="76" y1="86" x2="76" y2="164" strokeWidth="4" />
            <circle cx="76" cy="78" r="7" fill={engraveColor} fillOpacity="0.8" />
            <line x1="164" y1="86" x2="164" y2="164" strokeWidth="4" />
            <circle cx="164" cy="78" r="7" fill={engraveColor} fillOpacity="0.8" />
          </g>
        )}

        {side === 'reverse' && (coin.reverseMotif === 'kufic-mint' || coin.reverseMotif === 'floral-mint' || coin.reverseMotif === 'imperial-tughra') && (
          <g fill="none" stroke={engraveColor}>
            <circle cx="120" cy="120" r="74" strokeWidth="2" />
            <circle cx="120" cy="120" r="62" strokeWidth="1.2" strokeDasharray="5 4" />
            <text x="120" y="96" textAnchor="middle" fill={engraveColor} fontSize="13" fontWeight="800" fontFamily="Vazirmatn, sans-serif">
              ضرب {coin.mintCity.split('،')[0]}
            </text>
            <line x1="82" y1="110" x2="158" y2="110" strokeWidth="1.8" />
            <text x="120" y="132" textAnchor="middle" fill={engraveColor} fontSize="12" fontWeight="700" fontFamily="Vazirmatn, sans-serif">
              {coin.dynastyName}
            </text>
            <text x="120" y="156" textAnchor="middle" fill={engraveColor} fontSize="11" fontFamily="Vazirmatn, sans-serif">
              {coin.weightGrams} گرم • عیار {coin.purityPercent}٪
            </text>
          </g>
        )}
      </svg>

      {/* Interactive Hotspot Pins */}
      {sideHotspots.map((spot, idx) => {
        const isActive = activeHotspotId === spot.id
        return (
          <button
            key={spot.id}
            type="button"
            data-testid={`coin-hotspot-${spot.id}`}
            onClick={() => onSelectHotspot(spot.id)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-extrabold transition ${
              isActive
                ? 'scale-110 border-white bg-turquoise text-slate-950 shadow-[0_0_0_6px_rgba(46,196,182,0.35)]'
                : 'border-gold bg-slate-950/90 text-gold hover:scale-105'
            }`}
            aria-label={spot.label}
            title={spot.label}
          >
            {idx + 1}
          </button>
        )
      })}
    </div>
  )
}

function InteractiveCoinsMuseumPage() {
  const [eraFilter, setEraFilter] = useState<'all' | CoinEraGroup>('all')
  const [metalFilter, setMetalFilter] = useState<'all' | CoinMetal>('all')
  const [selectedId, setSelectedId] = useState<string>(MUSEUM_COINS[0].id)
  const [side, setSide] = useState<'obverse' | 'reverse'>('obverse')
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(MUSEUM_COINS[0].hotspots[0]?.id ?? null)
  const [coinCount, setCoinCount] = useState<number>(1)

  const filteredCoins = useMemo(
    () =>
      MUSEUM_COINS.filter(
        (c) => (eraFilter === 'all' || c.eraGroup === eraFilter) && (metalFilter === 'all' || c.metal === metalFilter),
      ),
    [eraFilter, metalFilter],
  )

  const activeCoin = useMemo(
    () => filteredCoins.find((c) => c.id === selectedId) ?? filteredCoins[0] ?? MUSEUM_COINS[0],
    [filteredCoins, selectedId],
  )

  const sideHotspots = useMemo(
    () => activeCoin.hotspots.filter((h) => h.side === side),
    [activeCoin, side],
  )

  const activeHotspot = useMemo(
    () => sideHotspots.find((h) => h.id === activeHotspotId) ?? sideHotspots[0] ?? null,
    [sideHotspots, activeHotspotId],
  )

  const bullion = useMemo(() => calculateCoinBullion(activeCoin, coinCount), [activeCoin, coinCount])

  const handleSelectCoin = (coin: MuseumCoin) => {
    setSelectedId(coin.id)
    setSide('obverse')
    const firstObverse = coin.hotspots.find((h) => h.side === 'obverse') ?? coin.hotspots[0]
    setActiveHotspotId(firstObverse?.id ?? null)
  }

  const handleFlip = () => {
    const nextSide = side === 'obverse' ? 'reverse' : 'obverse'
    setSide(nextSide)
    const firstOnSide = activeCoin.hotspots.find((h) => h.side === nextSide)
    setActiveHotspotId(firstOnSide?.id ?? null)
  }

  const badge = CERTAINTY_BADGE[activeCoin.dateCertainty]

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      {/* Hero */}
      <section className="rounded-3xl border border-gold/25 bg-gradient-to-br from-slate-950/90 via-indigo-950/60 to-slate-950/90 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
            موزهٔ تعاملی سکه‌شناسی • ۱۲ سکهٔ مستند
          </span>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              to="/purchasing-power"
              className="rounded-full border border-turquoise/35 bg-turquoise/10 px-3 py-1 font-medium text-turquoise transition hover:bg-turquoise/20"
            >
              قدرت خرید در تاریخ ↗
            </Link>
            <Link
              to="/dynasty/$slug"
              params={{ slug: activeCoin.dynastySlug }}
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-200 transition hover:border-gold/40"
            >
              دودمان {activeCoin.dynastyName} ↗
            </Link>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-black tracking-tight text-amber-50 sm:text-4xl">
          موزهٔ تعاملی سکه و مُهر ایران
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
          دوازده سکهٔ تاریخ‌ساز ایران را از دریک طلای داریوش بزرگ و دراخم‌های ساسانی تا دینار سامانی، عباسی شاه عباس و تومان ماشینی تهران با نمای دوطرفه، ذره‌بین جزئیات و محاسبه‌گر وزن فلز و قدرت خرید بررسی کنید.
        </p>

        {/* Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر دوره">
            {(['all', 'ancient', 'medieval', 'early-modern'] as const).map((era) => (
              <button
                key={era}
                type="button"
                data-testid={`coins-filter-era-${era}`}
                onClick={() => setEraFilter(era)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  eraFilter === era
                    ? 'border-gold bg-gold/20 text-amber-100'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-gold/40'
                }`}
              >
                {COIN_ERA_LABELS[era]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="فیلتر فلز">
            {(['all', 'gold', 'silver'] as const).map((m) => (
              <button
                key={m}
                type="button"
                data-testid={`coins-filter-metal-${m}`}
                onClick={() => setMetalFilter(m)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  metalFilter === m
                    ? 'border-turquoise bg-turquoise/20 text-teal-100'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-turquoise/40'
                }`}
              >
                {COIN_METAL_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Coin Gallery Strip */}
      <section className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4" aria-label="فهرست سکه‌ها">
        {filteredCoins.map((coin) => {
          const selected = coin.id === activeCoin.id
          return (
            <button
              key={coin.id}
              type="button"
              data-testid={`coin-card-${coin.id}`}
              onClick={() => handleSelectCoin(coin)}
              className={`flex flex-col items-start rounded-2xl border p-3.5 text-right transition ${
                selected
                  ? 'border-gold bg-gold/15 shadow-lg shadow-amber-950/30'
                  : 'border-white/10 bg-slate-900/60 hover:border-gold/35 hover:bg-slate-900/90'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${
                    coin.metal === 'gold' ? 'bg-amber-400' : 'bg-slate-300'
                  }`}
                />
                <span className="text-[11px] text-slate-400">{coin.periodLabel.split('(')[0]}</span>
              </div>
              <span className="mt-2 text-sm font-bold text-amber-50">{coin.name}</span>
              <span className="mt-1 text-xs text-slate-400">
                {coin.dynastyName} • {coin.weightGrams} گرم
              </span>
            </button>
          )
        })}
      </section>

      {/* Main Interactive Showcase */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left: Coin Viewer + Flip + Hotspots */}
        <div className="rounded-3xl border border-gold/20 bg-slate-950/85 p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span
              data-testid="coin-side-badge"
              className="rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-bold text-gold"
            >
              {side === 'obverse' ? 'نمای روی سکه' : 'نمای پشت سکه'}
            </span>
            <button
              type="button"
              data-testid="coin-flip-btn"
              onClick={handleFlip}
              className="rounded-xl border border-turquoise/45 bg-turquoise/15 px-3.5 py-1.5 text-xs font-bold text-turquoise transition hover:bg-turquoise/25"
            >
              چرخاندن سکه ↻
            </button>
          </div>

          <div className="my-6">
            <CoinArtwork
              coin={activeCoin}
              side={side}
              activeHotspotId={activeHotspot?.id ?? null}
              onSelectHotspot={setActiveHotspotId}
            />
          </div>

          <p className="text-center text-xs leading-6 text-slate-300">
            {side === 'obverse' ? activeCoin.obverseSummary : activeCoin.reverseSummary}
          </p>

          {/* Hotspot Inspector Box */}
          {activeHotspot && (
            <div
              data-testid="coin-hotspot-detail"
              className="mt-5 rounded-2xl border border-turquoise/30 bg-turquoise/10 p-4"
            >
              <div className="text-xs font-bold text-turquoise">ذره‌بین جزئیات: {activeHotspot.label}</div>
              <p className="mt-1.5 text-xs leading-6 text-slate-200">{activeHotspot.detail}</p>
            </div>
          )}

          {/* Hotspot quick pills */}
          <div className="mt-3 flex flex-wrap gap-2">
            {sideHotspots.map((spot, i) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => setActiveHotspotId(spot.id)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  activeHotspot?.id === spot.id
                    ? 'border-turquoise bg-turquoise/20 text-teal-100'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-turquoise/40'
                }`}
              >
                {i + 1}. {spot.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Specs + Bullion Calculator + Three Layers */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* Identity & Technical Specs */}
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                {badge.label}
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] text-slate-300">
                {activeCoin.periodLabel}
              </span>
            </div>

            <h2 data-testid="active-coin-name" className="mt-3 text-xl font-black text-amber-50 sm:text-2xl">
              {activeCoin.name}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{activeCoin.subtitle}</p>

            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <dt className="text-[11px] text-slate-400">فرمانروا</dt>
                <dd className="mt-1 text-xs font-bold text-amber-100">{activeCoin.rulerName}</dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <dt className="text-[11px] text-slate-400">فلز و عیار</dt>
                <dd className="mt-1 text-xs font-bold text-amber-100">
                  {activeCoin.metalLabel} ({activeCoin.purityPercent}٪)
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <dt className="text-[11px] text-slate-400">وزن و قطر</dt>
                <dd className="mt-1 text-xs font-bold text-amber-100">
                  {activeCoin.weightGrams} گرم • {activeCoin.diameterMm} میلی‌متر
                </dd>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                <dt className="text-[11px] text-slate-400">ضرابخانه</dt>
                <dd className="mt-1 text-xs font-bold text-slate-100">{activeCoin.mintCity}</dd>
              </div>
              <div className="col-span-2 rounded-2xl border border-white/10 bg-white/5 p-3">
                <dt className="text-[11px] text-slate-400">خط و کتیبه</dt>
                <dd className="mt-1 text-xs font-bold text-slate-100">{activeCoin.scriptName}</dd>
              </div>
            </dl>

            <div className="mt-4 rounded-2xl border border-gold/20 bg-gold/5 p-3.5">
              <div className="text-[11px] font-semibold text-gold">متن یا نشان سکه</div>
              <div className="mt-1 text-sm font-bold text-amber-50">{activeCoin.inscriptionText}</div>
              <div className="mt-1 text-xs text-slate-300">{activeCoin.inscriptionTranslation}</div>
            </div>
          </div>

          {/* Live Bullion & Purchasing Power Calculator */}
          <div className="rounded-3xl border border-turquoise/25 bg-slate-950/85 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-teal-100">محاسبه‌گر وزن فلز و قدرت خرید</h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  تعداد سکه را تغییر دهید تا وزن خالص فلز گران‌بها و معادل تاریخی آن را ببینید.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <span>تعداد سکه:</span>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={coinCount}
                  data-testid="coin-qty-input"
                  onChange={(e) => setCoinCount(Math.max(1, Number(e.target.value) || 1))}
                  className="w-24 rounded-xl border border-turquoise/40 bg-slate-900 px-3 py-1.5 text-center text-sm font-bold text-amber-100 focus:border-gold focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <div className="text-[11px] text-slate-400">وزن ناخالص کل</div>
                <div data-testid="coin-gross-weight" className="mt-1 text-lg font-black text-amber-100">
                  {bullion.grossGrams} گرم
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <div className="text-[11px] text-slate-400">فلز خالص ({activeCoin.metal === 'gold' ? 'طلا' : 'نقره'})</div>
                <div data-testid="coin-pure-weight" className="mt-1 text-lg font-black text-gold">
                  {bullion.pureGrams} گرم
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <div className="text-[11px] text-slate-400">برآورد وزنی شمش (تقریبی)</div>
                <div data-testid="coin-usd-estimate" className="mt-1 text-lg font-black text-turquoise">
                  ~{bullion.illustrativeUsd.toLocaleString('en-US')} دلار
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="text-xs font-bold text-amber-200">قدرت خرید در روزگار خود</div>
              <p className="mt-1 text-xs leading-6 text-slate-300">{activeCoin.historicalPurchasingPower}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {activeCoin.basketExamples.map((b) => (
                  <span
                    key={b.item}
                    className="rounded-xl border border-gold/25 bg-gold/10 px-3 py-1 text-xs font-medium text-amber-100"
                  >
                    {(b.unitAmount * bullion.safeCount).toLocaleString('fa-IR')} {b.unit} • {b.item}
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-3 text-[11px] text-slate-400">
              توجه: برآورد دلاری صرفاً بر پایهٔ وزن فلز خام برای درک مقیاس تاریخی است و ارزش کلکسیونی یا قیمت بازار روز نیست.
            </p>
          </div>
        </div>
      </section>

      {/* Three-Layer Analysis + Sources */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-emerald-400/25 bg-emerald-950/20 p-5">
          <h3 className="text-sm font-extrabold text-emerald-300">شواهد تاریخی</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">{activeCoin.historicalEvidence}</p>
        </article>
        <article className="rounded-2xl border border-gold/25 bg-amber-950/20 p-5">
          <h3 className="text-sm font-extrabold text-gold">خوانش فکری</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">{activeCoin.philosophicalReading}</p>
        </article>
        <article className="rounded-2xl border border-turquoise/25 bg-cyan-950/20 p-5">
          <h3 className="text-sm font-extrabold text-turquoise">معنای امروز</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">{activeCoin.modernMeaning}</p>
        </article>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-slate-950/75 p-5">
        <h3 className="text-xs font-bold text-slate-300">منابع علمی این سکه</h3>
        <ul className="mt-2 list-disc space-y-1 pr-5 text-xs text-slate-400">
          {activeCoin.sources.map((src) => (
            <li key={src}>{src}</li>
          ))}
        </ul>
      </section>
      <section aria-label="بایگانی زمانی سکه‌ها" className="mt-6">
        <CoinsPage embedded />
      </section>
    </main>
  )
}
