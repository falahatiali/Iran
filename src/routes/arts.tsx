import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  ARTS_EVIDENCE_NOTES,
  CALLIGRAPHY_SCRIPTS,
  CARPET_MOTIFS,
  CARPET_SCHOOLS,
  MINIATURE_SCHOOLS,
} from '../data/arts'
import { seo } from '../lib/seo'

type ArtsTab = 'carpet' | 'miniature' | 'calligraphy'

export const Route = createFileRoute('/arts')({
  head: () =>
    seo({
      title: 'رمزگشای فرش، نگارگری و خطاطی ایرانی',
      description: "رمزگشای فرش، نگارگری و خطاطی ایرانی: نقشهٔ تعاملی ترنج و لچک و ۸ مکتب قالی، ۵ مکتب نگارگری از بهزاد تا رضا عباسی و سیر خط از میخی تا نستعلیق.",
      path: '/arts',
    }),
  component: ArtsPage,
})

function ArtsPage() {
  const [tab, setTab] = useState<ArtsTab>('carpet')
  const [selectedMotifId, setSelectedMotifId] = useState<string>(CARPET_MOTIFS[0].id)
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>(CARPET_SCHOOLS[0].id)
  const [selectedScriptId, setSelectedScriptId] = useState<string>('nastaliq')
  const [samplePhrase, setSamplePhrase] = useState<string>('بنی‌آدم اعضای یک پیکرند')

  const activeMotif = useMemo(
    () => CARPET_MOTIFS.find((m) => m.id === selectedMotifId) ?? CARPET_MOTIFS[0],
    [selectedMotifId],
  )
  const activeSchool = useMemo(
    () => CARPET_SCHOOLS.find((s) => s.id === selectedSchoolId) ?? CARPET_SCHOOLS[0],
    [selectedSchoolId],
  )
  const activeScript = useMemo(
    () => CALLIGRAPHY_SCRIPTS.find((s) => s.id === selectedScriptId) ?? CALLIGRAPHY_SCRIPTS[0],
    [selectedScriptId],
  )

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">فرهنگ و هنر · موزهٔ بصری هنرهای ایران</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">
          رمزگشای فرش، نگارگری و خطاطی ایرانی
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          چگونه یک قالی ایرانی را بخوانیم، پنج مکتب بزرگ نگارگری را از هم بازشناسیم و سیر خط ایرانی را از میخی هخامنشی تا نستعلیق میرعماد دنبال کنیم؟ هر سه شاخه در این موزهٔ تعاملی با منبع و نمونهٔ بصری گرد آمده‌اند.
        </p>

        {/* Main 3 Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="بخش‌های موزهٔ هنرهای ایرانی">
          {(
            [
              { id: 'carpet', label: '۱. رمزگشای قالی ایرانی' },
              { id: 'miniature', label: '۲. مکاتب نگارگری' },
              { id: 'calligraphy', label: '۳. سیر خط و خوشنویسی' },
            ] as const
          ).map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`min-h-11 rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? 'border-gold bg-gold text-night'
                    : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55 hover:text-gold-bright'
                }`}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </header>

      {/* TAB 1: CARPET DECODER */}
      {tab === 'carpet' && (
        <div className="mt-6 space-y-6">
          <section aria-label="نقشهٔ تعاملی خواندن قالی ایرانی" className="glass rounded-3xl p-5 sm:p-7">
            <h2 className="text-2xl font-black text-gold-bright">چگونه نقشهٔ یک قالی ایرانی را بخوانیم؟</h2>
            <p className="mt-1 text-xs text-ivory/75">
              روی هر بخش نقشهٔ فرش یا دکمه‌های زیر آن کلیک کنید تا نمادشناسی و نشانهٔ تشخیص آن را ببینید.
            </p>

            <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Interactive SVG Carpet Anatomy */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-gold/30 bg-night/70 p-3">
                  <svg
                    viewBox="0 0 400 560"
                    role="img"
                    aria-label="نمودار تعاملی اجزای قالی ایرانی شامل حاشیه، لچک، ترنج، بته‌جقه، درخت زندگی، شکارگاه و اسلیمی"
                    className="mx-auto h-auto w-full max-w-[340px]"
                  >
                    <rect x="12" y="12" width="376" height="536" rx="10" fill="#1B2A4A" stroke="#D4AF37" strokeWidth="4" />
                    <rect
                      x="28"
                      y="28"
                      width="344"
                      height="504"
                      rx="6"
                      fill={selectedMotifId === 'hashiyeh' ? '#9E2A2B' : '#7C232A'}
                      stroke="#E9C46A"
                      strokeWidth={selectedMotifId === 'hashiyeh' ? 4 : 2}
                    />
                    <rect x="64" y="64" width="272" height="432" rx="4" fill="#162447" stroke="#D4AF37" strokeWidth="2" />

                    {[
                      'M64,64 L148,64 Q94,96 64,154 Z',
                      'M336,64 L252,64 Q306,96 336,154 Z',
                      'M64,496 L148,496 Q94,464 64,406 Z',
                      'M336,496 L252,496 Q306,464 336,406 Z',
                    ].map((d, i) => (
                      <path
                        key={i}
                        d={d}
                        fill={selectedMotifId === 'lachak' ? '#E9C46A' : '#2A9D8F'}
                        fillOpacity={selectedMotifId === 'lachak' ? 0.9 : 0.55}
                        stroke="#F4E4BA"
                        strokeWidth="1.5"
                      />
                    ))}

                    <path
                      d="M100,200 C140,160 260,160 300,200 C330,240 330,320 300,360 C260,400 140,400 100,360 C70,320 70,240 100,200 Z"
                      fill="none"
                      stroke={selectedMotifId === 'eslimi' ? '#F4D06F' : '#D4AF37'}
                      strokeOpacity={selectedMotifId === 'eslimi' ? 1 : 0.45}
                      strokeWidth={selectedMotifId === 'eslimi' ? 3.5 : 1.5}
                      strokeDasharray="6 4"
                    />

                    <path
                      d="M200,478 L200,365 M200,435 L162,405 M200,435 L238,405 M200,405 L172,380 M200,405 L228,380"
                      fill="none"
                      stroke={selectedMotifId === 'derakht' ? '#52D1B8' : '#2A9D8F'}
                      strokeWidth={selectedMotifId === 'derakht' ? 4 : 2.5}
                      strokeLinecap="round"
                    />

                    <path
                      d="M296,192 C276,184 276,154 294,142 C304,136 312,144 306,152 C318,162 316,188 296,192 Z"
                      fill={selectedMotifId === 'boteh' ? '#F4A261' : '#C8963E'}
                      stroke="#FFF3D6"
                      strokeWidth="1.5"
                    />

                    <circle
                      cx="112"
                      cy="395"
                      r="22"
                      fill={selectedMotifId === 'shekargah' ? '#E76F51' : '#8F1D21'}
                      fillOpacity="0.8"
                      stroke="#F4E4BA"
                      strokeWidth="1.5"
                    />

                    <ellipse cx="200" cy="195" rx="18" ry="12" fill="#D4AF37" fillOpacity="0.8" />
                    <ellipse cx="200" cy="365" rx="18" ry="12" fill="#D4AF37" fillOpacity="0.8" />
                    <path
                      d="M200,208 L244,244 L256,280 L244,316 L200,352 L156,316 L144,280 L156,244 Z"
                      fill={selectedMotifId === 'toranj' ? '#E9C46A' : '#9E2A2B'}
                      stroke="#FFF3D6"
                      strokeWidth={selectedMotifId === 'toranj' ? 3.5 : 2}
                    />
                    <circle cx="200" cy="280" r="22" fill="#1B365D" stroke="#F4D06F" strokeWidth="2" />

                    {CARPET_MOTIFS.map((m, idx) => {
                      const active = m.id === selectedMotifId
                      return (
                        <g
                          key={m.id}
                          role="button"
                          tabIndex={0}
                          aria-label={`انتخاب نقش ${m.name}`}
                          onClick={() => setSelectedMotifId(m.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setSelectedMotifId(m.id)
                            }
                          }}
                          className="cursor-pointer"
                        >
                          <circle
                            cx={m.cx}
                            cy={m.cy}
                            r={active ? 16 : 13}
                            fill={active ? '#F4D06F' : '#0E1726'}
                            stroke="#F4D06F"
                            strokeWidth="2.5"
                          />
                          <text
                            x={m.cx}
                            y={m.cy + 4}
                            textAnchor="middle"
                            fontSize="12"
                            fontWeight="700"
                            fill={active ? '#0E1726' : '#F4D06F'}
                          >
                            {(idx + 1).toLocaleString('fa-IR')}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                </div>
              </div>

              {/* Motif Selector & Decoded Card */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap gap-2">
                  {CARPET_MOTIFS.map((m, idx) => {
                    const active = m.id === selectedMotifId
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMotifId(m.id)}
                        className={`min-h-10 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-gold bg-gold text-night'
                            : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55'
                        }`}
                      >
                        {(idx + 1).toLocaleString('fa-IR')}. {m.name}
                      </button>
                    )
                  })}
                </div>

                <article className="rounded-2xl border border-gold/30 bg-night/55 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xl font-black text-gold-bright">{activeMotif.name}</h3>
                    <span className="text-xs font-bold text-turquoise-soft">{activeMotif.positionLabel}</span>
                  </div>
                  <p className="mt-1 text-xs text-ivory/60">{activeMotif.englishName}</p>
                  <div className="mt-4 space-y-3 text-sm leading-7 text-ivory/85">
                    <p>
                      <strong className="text-gold-bright">نماد و معنا:</strong> {activeMotif.symbolism}
                    </p>
                    <p>
                      <strong className="text-turquoise-soft">چطور تشخیص بدهیم؟</strong> {activeMotif.howToSpot}
                    </p>
                    <p>
                      <strong className="text-ivory">پیشینهٔ تاریخی:</strong> {activeMotif.historicalNote}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-gold/15 pt-2 text-xs text-ivory/60">
                    منبع: {activeMotif.source}
                  </p>
                </article>
              </div>
            </div>
          </section>

          {/* Regional Carpet Schools */}
          <section aria-label="هشت مکتب بزرگ قالی ایران" className="glass rounded-3xl p-5 sm:p-7">
            <h2 className="text-2xl font-black text-gold-bright">هشت مکتب بزرگ قالی ایران و رنگ‌های طبیعی</h2>
            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="مکاتب قالی ایران">
              {CARPET_SCHOOLS.map((s) => {
                const active = s.id === activeSchool.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedSchoolId(s.id)}
                    className={`min-h-10 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-gold bg-gold text-night'
                        : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55'
                    }`}
                  >
                    {s.name}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 grid gap-5 md:grid-cols-12">
              <div className="space-y-2 md:col-span-7">
                <p className="text-xs font-bold text-turquoise-soft">
                  {activeSchool.region} · {activeSchool.knotType}
                </p>
                <h3 className="text-xl font-black text-gold-bright">مکتب قالی {activeSchool.name}</h3>
                <p className="text-sm leading-7 text-ivory/85">{activeSchool.summary}</p>
                <p className="text-xs leading-6 text-ivory/80">
                  <strong className="text-gold-bright">نقشهٔ امضا:</strong> {activeSchool.signatureMotif}
                </p>
                <p className="text-xs text-ivory/60">منبع: {activeSchool.source}</p>
              </div>

              <div className="md:col-span-5">
                <p className="text-xs font-bold text-ivory/75">پالت رنگ‌های طبیعی (گیاهی و معدنی):</p>
                <div className="mt-2.5 space-y-2">
                  {activeSchool.palette.map((c) => (
                    <div
                      key={c.name}
                      className="flex items-center gap-3 rounded-xl border border-gold/15 bg-night/50 p-2.5"
                    >
                      <span
                        className="h-8 w-8 shrink-0 rounded-lg border border-ivory/25"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-ivory">{c.name}</p>
                        <p className="text-[11px] text-ivory/65">{c.dyeSource}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: MINIATURE PAINTING SCHOOLS */}
      {tab === 'miniature' && (
        <section aria-label="پنج مکتب بزرگ نگارگری ایران" className="mt-6 space-y-4">
          <div className="glass rounded-3xl p-5 sm:p-7">
            <h2 className="text-2xl font-black text-gold-bright">پنج مکتب بزرگ نگارگری (مینیاتور ایرانی)</h2>
            <p className="mt-2 text-sm leading-7 text-ivory/85">
              نگارگری ایرانی جهان را از زاویهٔ «دیدهٔ خرد» نشان می‌دهد نه پرسپکتیو تک‌نقطه‌ای؛ در پنج مکتب زیر می‌توانید تفاوت ترکیب‌بندی، رنگ‌گذاری و آثار شاخص هر دوره را مقایسه کنید.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {MINIATURE_SCHOOLS.map((school) => (
              <article key={school.id} className="glass flex flex-col justify-between rounded-2xl p-5">
                <div>
                  <p className="text-xs font-bold text-turquoise-soft">{school.era}</p>
                  <h3 className="mt-1 text-lg font-black text-gold-bright">{school.name}</h3>
                  <p className="mt-1 text-xs font-bold text-ivory/75">استادان شاخص: {school.masters}</p>
                  <p className="mt-3 text-sm leading-7 text-ivory/85">{school.composition}</p>
                  <p className="mt-2 text-xs leading-6 text-ivory/80">
                    <strong className="text-gold-bright">آثار ماندگار:</strong> {school.signatureWorks}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {school.palette.map((p) => (
                      <span
                        key={p.name}
                        className="inline-flex items-center gap-1.5 rounded-full border border-gold/20 bg-night/50 px-2.5 py-1 text-[11px] text-ivory/85"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-ivory/30"
                          style={{ backgroundColor: p.hex }}
                          aria-hidden="true"
                        />
                        {p.name}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="mt-4 border-t border-gold/15 pt-2 text-[11px] text-ivory/60">
                  منبع: {school.source}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: CALLIGRAPHY & SCRIPT EVOLUTION */}
      {tab === 'calligraphy' && (
        <section aria-label="سیر خط و خوشنویسی ایران" className="mt-6 space-y-5">
          <div className="glass rounded-3xl p-5 sm:p-7">
            <h2 className="text-2xl font-black text-gold-bright">سیر خط و خوشنویسی ایران: از میخی تا شکسته نستعلیق</h2>
            <p className="mt-2 text-sm leading-7 text-ivory/85">
              یک خط را انتخاب کنید و عبارت فارسی دلخواه خود را بنویسید تا تناسب، شیب سطر و ریتم خوانش هر مرحله را با توضیح تاریخی آن ببینید.
            </p>

            <div className="mt-4">
              <label htmlFor="calligraphy-phrase" className="block text-xs font-bold text-turquoise-soft">
                عبارت نمونه برای مقایسهٔ حس و تناسب خط‌ها:
              </label>
              <input
                id="calligraphy-phrase"
                type="text"
                value={samplePhrase}
                onChange={(e) => setSamplePhrase(e.target.value)}
                maxLength={80}
                className="mt-1.5 min-h-11 w-full rounded-2xl border border-gold/30 bg-night/60 px-4 py-2 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="مراحل تحول خط در ایران">
              {CALLIGRAPHY_SCRIPTS.map((sc) => {
                const active = sc.id === activeScript.id
                return (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedScriptId(sc.id)}
                    className={`min-h-10 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-gold bg-gold text-night'
                        : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55'
                    }`}
                  >
                    {sc.name}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              <div className="flex flex-col items-center justify-center rounded-2xl border border-gold/30 bg-night/70 p-6 text-center lg:col-span-6">
                <span className="rounded-full border border-turquoise-soft/35 bg-turquoise-soft/10 px-3 py-0.5 text-[11px] font-bold text-turquoise-soft">
                  {activeScript.badge}
                </span>
                <p
                  className={`mt-5 text-2xl text-gold-bright sm:text-3xl ${activeScript.sampleFontClass}`}
                  style={{
                    transform: `skewX(${activeScript.slantDeg}deg)`,
                    letterSpacing: activeScript.letterSpacing,
                    lineHeight: activeScript.lineHeight,
                  }}
                >
                  {samplePhrase.trim() || 'بنی‌آدم اعضای یک پیکرند'}
                </p>
                <p className="mt-4 text-[11px] text-ivory/55">
                  نمایش آموزشی تناسب و شیب سطر ({activeScript.name})
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-gold/20 bg-night/45 p-5 lg:col-span-6">
                <p className="text-xs font-bold text-turquoise-soft">{activeScript.era}</p>
                <h3 className="text-xl font-black text-gold-bright">{activeScript.name}</h3>
                <p className="text-xs font-bold text-ivory/80">استادان و پایه‌گذاران: {activeScript.keyFigure}</p>
                <p className="text-sm leading-7 text-ivory/85">
                  <strong className="text-gold-bright">هندسه و تناسب:</strong> {activeScript.proportionNote}
                </p>
                <p className="text-sm leading-7 text-ivory/80">{activeScript.historicalNote}</p>
                <p className="border-t border-gold/15 pt-2 text-xs text-ivory/60">منبع: {activeScript.source}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Evidence vs Pedagogical Reading */}
      <section aria-label="مرز شواهد تاریخی و یادداشت آموزشی" className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-gold-bright">شواهد تاریخی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {ARTS_EVIDENCE_NOTES.historicalEvidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-turquoise-soft">تحلیل و یادداشت آموزشی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {ARTS_EVIDENCE_NOTES.pedagogicalReading.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
