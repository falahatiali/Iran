import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  ENGINEERING_SYSTEMS,
  type EngineeringHotspot,
  type EngineeringSystemId,
} from '../data/engineering'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

export const Route = createFileRoute('/engineering')({
  head: () =>
    seo({
      title: 'کالبدشکافی تعاملی مهندسی بومی ایران — قنات، بادگیر، آسباد و شوشتر',
      description: "کالبدشکافی تعاملی مهندسی بومی ایران: برش‌های فنی قنات، بادگیر و یخچال کویری، آسیاب بادی نشتیفان، باغ ایرانی و سازه‌های آبی شوشتر با منبع.",
      path: '/engineering',
    }),
  component: EngineeringPage,
})

function EngineeringBlueprint({
  systemId,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
}: {
  systemId: EngineeringSystemId
  hotspots: readonly EngineeringHotspot[]
  activeHotspotId: string
  onSelectHotspot: (id: string) => void
}) {
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={`نقشهٔ برش فنی تعاملی سامانهٔ مهندسی ${systemId}`}
      className="h-auto w-full rounded-2xl border border-gold/25 bg-[#0B1526]"
    >
      {/* Subtle blueprint grid */}
      <defs>
        <pattern id="bp-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#38BDF8" strokeOpacity="0.09" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="url(#bp-grid)" />

      {systemId === 'qanat' && (
        <g>
          {/* Mountain slope & ground surface */}
          <path d="M0,115 Q140,120 260,188 T640,270 L640,360 L0,360 Z" fill="#2A231D" fillOpacity="0.85" />
          <path d="M0,115 Q140,120 260,188 T640,270" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
          {/* Underground aquifer */}
          <path d="M0,210 Q140,205 220,248 L220,330 L0,330 Z" fill="#0EA5E9" fillOpacity="0.28" />
          <path d="M0,210 Q140,205 220,248" fill="none" stroke="#38BDF8" strokeDasharray="5 4" strokeWidth="2" />
          {/* Gentle sloping Qanat tunnel */}
          <line x1="92" y1="242" x2="556" y2="268" stroke="#38BDF8" strokeWidth="9" strokeLinecap="round" />
          <line x1="92" y1="242" x2="556" y2="268" stroke="#BAE6FD" strokeWidth="2" strokeDasharray="8 6" />
          {/* Mother well + vertical ventilation shafts */}
          <line x1="92" y1="118" x2="92" y2="245" stroke="#E9C46A" strokeWidth="5" />
          {[190, 295, 395, 485].map((x, i) => {
            const topY = 148 + i * 28
            const botY = 247 + i * 6
            return <line key={x} x1={x} y1={topY} x2={x} y2={botY} stroke="#E9C46A" strokeWidth="3" />
          })}
          {/* Surface stream at Mazhar */}
          <path d="M556,268 Q595,274 635,282" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          <text x="580" y="252" fill="#BAE6FD" fontSize="12" fontWeight="700">مظهر آب</text>
          <text x="30" y="102" fill="#F4D06F" fontSize="12" fontWeight="700">کوهپایه</text>
        </g>
      )}

      {systemId === 'badgir-yakhchal' && (
        <g>
          {/* Ground line */}
          <line x1="0" y1="255" x2="640" y2="255" stroke="#D4AF37" strokeWidth="2" />
          {/* Badgir tower & house */}
          <rect x="82" y="60" width="60" height="195" fill="#3B2F2F" stroke="#E9C46A" strokeWidth="2" />
          <line x1="112" y1="60" x2="112" y2="255" stroke="#E9C46A" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="44" y="180" width="190" height="75" fill="#2A231D" stroke="#D4AF37" strokeWidth="2" />
          {/* Underground Qanat & Pool */}
          <rect x="115" y="255" width="95" height="44" fill="#0EA5E9" fillOpacity="0.35" stroke="#38BDF8" strokeWidth="2" />
          {/* Airflow arrows */}
          <path d="M40,86 L92,86 L98,250 L165,268 L210,218" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Shade wall */}
          <rect x="336" y="128" width="16" height="127" fill="#5C4033" stroke="#E9C46A" strokeWidth="2" />
          {/* Ice pond */}
          <rect x="358" y="255" width="76" height="18" fill="#7DD3FC" fillOpacity="0.65" stroke="#BAE6FD" strokeWidth="1.5" />
          {/* Stepped Adobe Yakhchal Dome + Underground Ice Pit */}
          <path d="M455,255 Q488,118 525,84 Q562,118 595,255 Z" fill="#4A3B31" stroke="#E9C46A" strokeWidth="2.5" />
          <path d="M476,255 L488,332 L562,332 L574,255 Z" fill="#38BDF8" fillOpacity="0.32" stroke="#7DD3FC" strokeWidth="2" />
          <text x="525" y="302" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">مخزن یخ</text>
        </g>
      )}

      {systemId === 'nashtifan' && (
        <g>
          {/* Wind arrows from left */}
          {[75, 115, 155].map((y) => (
            <path key={y} d={`M24,${y} L120,${y}`} stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="8 5" />
          ))}
          <text x="30" y="56" fill="#7DD3FC" fontSize="12" fontWeight="700">باد ۱۲۰ روزهٔ سیستان</text>
          {/* Slotted Mudbrick Wind-Shield Wall */}
          <rect x="144" y="64" width="28" height="156" fill="#5C4033" stroke="#E9C46A" strokeWidth="2" />
          {/* Two-story mill structure */}
          <rect x="210" y="220" width="210" height="106" fill="#3B2F2F" stroke="#D4AF37" strokeWidth="2.5" />
          {/* Vertical shaft */}
          <line x1="315" y1="74" x2="315" y2="285" stroke="#F4D06F" strokeWidth="6" />
          {/* Wooden blades around vertical shaft */}
          {[248, 282, 348, 382].map((x) => (
            <rect key={x} x={x - 6} y="82" width="12" height="114" rx="2" fill="#A67B5B" stroke="#F4E4BA" strokeWidth="1.5" />
          ))}
          <line x1="242" y1="138" x2="388" y2="138" stroke="#F4E4BA" strokeWidth="3" />
          {/* Grinding stones in lower room */}
          <ellipse cx="315" cy="286" rx="48" ry="12" fill="#94A3B8" stroke="#F8FAFC" strokeWidth="2" />
          <ellipse cx="315" cy="302" rx="52" ry="12" fill="#64748B" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      )}

      {systemId === 'persian-garden' && (
        <g>
          {/* Outer garden wall (Pairidaeza) */}
          <rect x="76" y="34" width="488" height="292" rx="10" fill="#132A1E" stroke="#D4AF37" strokeWidth="4" />
          {/* Four quadrants (Chaharbagh) */}
          <rect x="96" y="54" width="204" height="114" rx="6" fill="#1E4630" stroke="#4ADE80" strokeOpacity="0.4" />
          <rect x="340" y="54" width="204" height="114" rx="6" fill="#1E4630" stroke="#4ADE80" strokeOpacity="0.4" />
          <rect x="96" y="196" width="204" height="110" rx="6" fill="#1E4630" stroke="#4ADE80" strokeOpacity="0.4" />
          <rect x="340" y="196" width="204" height="110" rx="6" fill="#1E4630" stroke="#4ADE80" strokeOpacity="0.4" />
          {/* Main water channels (cross axes) */}
          <rect x="308" y="38" width="24" height="284" fill="#0EA5E9" fillOpacity="0.7" />
          <rect x="80" y="172" width="480" height="20" fill="#0EA5E9" fillOpacity="0.65" />
          {/* Central Kushk pavilion */}
          <polygon points="320,144 358,182 320,220 282,182" fill="#9E2A2B" stroke="#F4D06F" strokeWidth="3" />
          {/* Cypress tree dots */}
          {[132, 178, 224, 416, 462, 508].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="108" r="11" fill="#2D6A4F" stroke="#86EFAC" strokeWidth="1.2" />
              <circle cx={cx} cy="252" r="11" fill="#2D6A4F" stroke="#86EFAC" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      )}

      {systemId === 'shushtar' && (
        <g>
          {/* Karun River incoming */}
          <path d="M10,120 L130,120" stroke="#0EA5E9" strokeWidth="26" strokeLinecap="round" />
          {/* Band-e Mizan Dam */}
          <rect x="102" y="88" width="22" height="70" fill="#B47B44" stroke="#F4D06F" strokeWidth="2.5" />
          {/* Split: Shatayt branch (down) & Gargar canal (right) */}
          <path d="M124,132 Q155,210 190,320" fill="none" stroke="#0284C7" strokeWidth="18" />
          <path d="M124,116 L370,152" fill="none" stroke="#38BDF8" strokeWidth="18" />
          {/* Rock ridge & underground tunnels */}
          <path d="M350,120 L455,148 L455,248 L350,220 Z" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="358" y1="168" x2="452" y2="196" stroke="#7DD3FC" strokeWidth="6" strokeDasharray="6 4" />
          <line x1="358" y1="194" x2="452" y2="222" stroke="#7DD3FC" strokeWidth="6" strokeDasharray="6 4" />
          {/* Waterfalls & Watermills complex */}
          <path d="M455,198 Q510,210 515,274 L625,295" fill="none" stroke="#38BDF8" strokeWidth="16" />
          <circle cx="520" cy="268" r="24" fill="#1E293B" stroke="#F4D06F" strokeWidth="3" strokeDasharray="5 3" />
          <text x="520" y="320" textAnchor="middle" fill="#BAE6FD" fontSize="12" fontWeight="700">مجموعهٔ آسیاب‌ها و آبشارها</text>
        </g>
      )}

      {/* Interactive numbered hotspots */}
      {hotspots.map((h) => {
        const active = h.id === activeHotspotId
        return (
          <g
            key={h.id}
            role="button"
            tabIndex={0}
            aria-label={`نقطهٔ ${faNum(h.number)}: ${h.label}`}
            onClick={() => onSelectHotspot(h.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelectHotspot(h.id)
              }
            }}
            className="cursor-pointer"
          >
            <circle
              cx={h.x}
              cy={h.y}
              r={active ? 18 : 14}
              fill={active ? '#F4D06F' : '#0B1526'}
              stroke="#F4D06F"
              strokeWidth="2.5"
            />
            <text
              x={h.x}
              y={h.y + 5}
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill={active ? '#0B1526' : '#F4D06F'}
            >
              {faNum(h.number)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function EngineeringPage() {
  const [systemId, setSystemId] = useState<EngineeringSystemId>('qanat')
  const system = useMemo(
    () => ENGINEERING_SYSTEMS.find((s) => s.id === systemId) ?? ENGINEERING_SYSTEMS[0],
    [systemId],
  )
  const [hotspotId, setHotspotId] = useState<string>(ENGINEERING_SYSTEMS[0].hotspots[0].id)

  const activeHotspot = useMemo(
    () => system.hotspots.find((h) => h.id === hotspotId) ?? system.hotspots[0],
    [system, hotspotId],
  )

  const handleSwitchSystem = (id: EngineeringSystemId) => {
    const next = ENGINEERING_SYSTEMS.find((s) => s.id === id) ?? ENGINEERING_SYSTEMS[0]
    setSystemId(next.id)
    setHotspotId(next.hotspots[0].id)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">علم و مهندسی بومی · برش‌های فنی تعاملی</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">
          کالبدشکافی تعاملی مهندسی بومی ایران
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          پنج شاهکار مهندسی پایدار ایرانی—از قنات و بادگیر و یخچال کویری تا آسباد نشتیفان، باغ ایرانی و سازه‌های آبی شوشتر—با برش فنی تعاملی، شرح دقیق فیزیک هر بخش و اسناد تاریخی.
        </p>

        {/* 5 System Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="پنج سامانهٔ مهندسی بومی ایران">
          {ENGINEERING_SYSTEMS.map((s) => {
            const active = s.id === system.id
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchSystem(s.id)}
                className={`min-h-11 rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? 'border-gold bg-gold text-night'
                    : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55 hover:text-gold-bright'
                }`}
              >
                {s.title}
              </button>
            )
          })}
        </div>
      </header>

      {/* Main Blueprint Explorer */}
      <section aria-label="کاوشگر برش فنی" className="glass mt-6 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-bold text-turquoise-soft">{system.era} · {system.location}</p>
            <h2 className="mt-1 text-2xl font-black text-gold-bright">{system.title}</h2>
            <p className="mt-1 text-sm font-bold text-ivory/80">{system.subtitle}</p>
            <p className="mt-2 text-sm leading-7 text-ivory/85">{system.summary}</p>
          </div>
          <span className="shrink-0 rounded-2xl border border-turquoise-soft/35 bg-turquoise-soft/10 px-3.5 py-2 text-xs font-bold text-turquoise-soft">
            {system.unescoNote}
          </span>
        </div>

        {/* Key Metrics */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {system.keyMetrics.map((m) => (
            <div key={m.label} className="rounded-2xl border border-gold/20 bg-night/50 p-3.5">
              <p className="text-[11px] font-bold text-ivory/65">{m.label}</p>
              <p className="mt-1 text-sm font-black text-gold-bright">{m.value}</p>
            </div>
          ))}
        </div>

        {/* Blueprint SVG + Hotspot Inspector */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <EngineeringBlueprint
              systemId={system.id}
              hotspots={system.hotspots}
              activeHotspotId={activeHotspot.id}
              onSelectHotspot={setHotspotId}
            />
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="flex flex-wrap gap-2">
              {system.hotspots.map((h) => {
                const active = h.id === activeHotspot.id
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setHotspotId(h.id)}
                    className={`min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-gold bg-gold text-night'
                        : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55'
                    }`}
                  >
                    {faNum(h.number)}. {h.label}
                  </button>
                )
              })}
            </div>

            <article className="rounded-2xl border border-gold/30 bg-night/55 p-5">
              <p className="text-xs font-bold text-turquoise-soft">
                بخش {faNum(activeHotspot.number)} از {faNum(system.hotspots.length)}
              </p>
              <h3 className="mt-1 text-lg font-black text-gold-bright">{activeHotspot.label}</h3>
              <p className="mt-3 text-sm leading-7 text-ivory/85">
                <strong className="text-turquoise-soft">سازوکار فیزیکی:</strong> {activeHotspot.physics}
              </p>
              <p className="mt-2.5 text-sm leading-7 text-ivory/80">
                <strong className="text-gold-bright">نکتهٔ تاریخی:</strong> {activeHotspot.historicalNote}
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Historical Evidence vs Modern Reading + Sources */}
      <section aria-label="شواهد تاریخی و معنای امروزی" className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-gold-bright">شواهد تاریخی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {system.historicalEvidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-turquoise-soft">تحلیل و معنای امروزی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {system.modernReading.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-4 border-t border-gold/15 pt-3">
            <p className="text-xs font-bold text-gold-bright">منابع:</p>
            <ul className="mt-1.5 list-disc space-y-1 pr-5 text-[11px] text-ivory/65">
              {system.sources.map((src) => (
                <li key={src}>{src}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  )
}
