import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  ASTROLABE_CITIES,
  ASTROLABE_PARTS,
  ASTROLABE_SEASONS,
  ASTRONOMY_EVIDENCE_NOTES,
  ASTRONOMY_SCHOLARS,
  BIRUNI_NANDANA_PRESET,
  MODERN_EARTH_RADIUS_KM,
  calculateBiruniEarthRadius,
  compareCalendarDrift,
  computeSolarAltitude,
} from '../data/astronomy'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

export const Route = createFileRoute('/astronomy')({
  head: () =>
    seo({
      title: 'آزمایشگاه علم و نجوم ایرانی — بیرونی، اسطرلاب و تقویم جلالی',
      description: "آزمایشگاه علم و نجوم ایرانی: تجربهٔ تعاملی روش ابوریحان بیرونی برای شعاع زمین، شبیه‌ساز اسطرلاب، مقایسهٔ دقت تقویم جلالی خیام و رصدخانهٔ مراغه.",
      path: '/astronomy',
    }),
  component: AstronomyPage,
})

function AstronomyPage() {
  // Module 1: Biruni Earth Radius
  const [mountainHeight, setMountainHeight] = useState<number>(BIRUNI_NANDANA_PRESET.heightMeters)
  const [dipAngle, setDipAngle] = useState<number>(BIRUNI_NANDANA_PRESET.dipAngleDeg)

  const biruniResult = useMemo(
    () => calculateBiruniEarthRadius(mountainHeight, dipAngle),
    [mountainHeight, dipAngle],
  )

  // Module 2: Astrolabe
  const [cityId, setCityId] = useState<string>(ASTROLABE_CITIES[2].id) // Isfahan
  const [seasonId, setSeasonId] = useState<(typeof ASTROLABE_SEASONS)[number]['id']>('spring')
  const [solarHour, setSolarHour] = useState<number>(10)
  const [selectedPartId, setSelectedPartId] = useState<string>(ASTROLABE_PARTS[1].id)

  const activeCity = useMemo(
    () => ASTROLABE_CITIES.find((c) => c.id === cityId) ?? ASTROLABE_CITIES[0],
    [cityId],
  )
  const activeSeason = useMemo(
    () => ASTROLABE_SEASONS.find((s) => s.id === seasonId) ?? ASTROLABE_SEASONS[0],
    [seasonId],
  )
  const activePart = useMemo(
    () => ASTROLABE_PARTS.find((p) => p.id === selectedPartId) ?? ASTROLABE_PARTS[0],
    [selectedPartId],
  )
  const solar = useMemo(
    () => computeSolarAltitude(activeCity.latitudeDeg, activeSeason.declinationDeg, solarHour),
    [activeCity, activeSeason, solarHour],
  )

  // Module 3: Khayyam Jalali Calendar Drift
  const [horizonYears, setHorizonYears] = useState<number>(3300)
  const drift = useMemo(() => compareCalendarDrift(horizonYears), [horizonYears])

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">علم و نجوم تاریخی · آزمایشگاه تعاملی</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">
          آزمایشگاه علم و نجوم ایرانی
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          خودتان با روش مثلثاتی ابوریحان بیرونی شعاع زمین را بسنجید، عنکبوت اسطرلاب ایرانی را در آسمان اصفهان و مراغه بچرخانید، دقت تقویم جلالی عمر خیام را در برابر میلادی آزمایش کنید و دستاوردهای رصدخانه‌های مراغه و سمرقند را مرور نمایید.
        </p>
      </header>

      {/* MODULE 1: BIRUNI EARTH RADIUS EXPERIMENT */}
      <section aria-label="آزمایش تعاملی ابوریحان بیرونی برای شعاع زمین" className="glass mt-6 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-turquoise-soft">آزمایش ۱ · دژ نندنه (حدود ۱۰۱۷ میلادی)</p>
            <h2 className="mt-1 text-2xl font-black text-gold-bright">
              روش ابوریحان بیرونی برای اندازه‌گیری شعاع زمین
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setMountainHeight(BIRUNI_NANDANA_PRESET.heightMeters)
              setDipAngle(BIRUNI_NANDANA_PRESET.dipAngleDeg)
            }}
            className="min-h-10 rounded-xl border border-gold/40 bg-night/60 px-3.5 py-1.5 text-xs font-bold text-gold-bright hover:border-gold"
          >
            بازگشت به دادهٔ واقعی نندنه
          </button>
        </div>

        <p className="mt-2 text-sm leading-7 text-ivory/85">
          بیرونی بدون پیمودن بیابان، تنها از قلهٔ کوهی به بلندای <span dir="ltr" className="font-mono text-gold-bright">h</span> زاویهٔ افت افق (<span dir="ltr" className="font-mono text-gold-bright">θ</span>) را با اسطرلاب بزرگ سنجید و با فرمول مثلثاتی{' '}
          <span dir="ltr" className="inline-block rounded bg-night/70 px-2 py-0.5 font-mono text-xs text-turquoise-soft">
            R = h · cos(θ) / (1 − cos(θ))
          </span>{' '}
          شعاع زمین را با دقت خیره‌کننده محاسبه کرد.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Interactive SVG Diagram */}
          <div className="lg:col-span-6">
            <svg
              viewBox="0 0 520 300"
              role="img"
              aria-label="نمودار هندسی روش ابوریحان بیرونی برای محاسبهٔ شعاع زمین از فراز کوه"
              className="h-auto w-full rounded-2xl border border-gold/25 bg-[#0B1526]"
            >
              {/* Earth curvature arc */}
              <circle cx="240" cy="430" r="245" fill="#162447" stroke="#38BDF8" strokeWidth="3" />
              {/* Center of Earth indicator */}
              <line x1="240" y1="185" x2="240" y2="295" stroke="#D4AF37" strokeDasharray="5 4" strokeWidth="1.8" />
              {/* Mountain triangle */}
              <polygon points="190,192 240,115 288,192" fill="#5C4033" stroke="#E9C46A" strokeWidth="2" />
              {/* Height h bracket */}
              <line x1="240" y1="115" x2="240" y2="185" stroke="#F4D06F" strokeWidth="2.5" />
              <text x="224" y="156" fill="#F4D06F" fontSize="13" fontWeight="800">h</text>
              {/* Horizontal line from summit */}
              <line x1="240" y1="115" x2="480" y2="115" stroke="#94A3B8" strokeDasharray="4 4" strokeWidth="1.5" />
              {/* Tangent sightline to horizon */}
              <line x1="240" y1="115" x2="410" y2="254" stroke="#38BDF8" strokeWidth="2.5" />
              <circle cx="385" cy="233" r="6" fill="#38BDF8" />
              <text x="398" y="226" fill="#BAE6FD" fontSize="12" fontWeight="700">خط افق</text>
              {/* Dip angle arc label */}
              <path d="M312,115 A72,72 0 0,1 296,161" fill="none" stroke="#F4A261" strokeWidth="2.5" />
              <text x="322" y="144" fill="#F4A261" fontSize="13" fontWeight="800">
                θ = {dipAngle.toFixed(2)}°
              </text>
              <text x="240" y="274" textAnchor="middle" fill="#E9C46A" fontSize="13" fontWeight="800">
                R ≈ {faNum(biruniResult.radiusKm)} کیلومتر
              </text>
            </svg>
          </div>

          {/* Sliders & Live Readout */}
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-gold/20 bg-night/50 p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="biruni-height" className="text-ivory">بلندای کوه (h)</label>
                <span className="text-gold-bright">{faNum(mountainHeight)} متر</span>
              </div>
              <input
                id="biruni-height"
                type="range"
                min={50}
                max={1000}
                step={5}
                value={mountainHeight}
                onChange={(e) => setMountainHeight(Number(e.target.value))}
                className="mt-2 w-full accent-gold"
              />

              <div className="mt-4 flex items-center justify-between text-xs font-bold">
                <label htmlFor="biruni-dip" className="text-ivory">زاویهٔ افت افق (θ)</label>
                <span className="text-turquoise-soft">{dipAngle.toFixed(4)} درجه</span>
              </div>
              <input
                id="biruni-dip"
                type="range"
                min={0.2}
                max={1.5}
                step={0.005}
                value={dipAngle}
                onChange={(e) => setDipAngle(Number(e.target.value))}
                className="mt-2 w-full accent-turquoise-soft"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-gold/25 bg-night/60 p-3.5 text-center">
                <p className="text-[11px] text-ivory/65">شعاع محاسبه‌شده</p>
                <p className="mt-1 text-lg font-black text-gold-bright">{faNum(biruniResult.radiusKm)}</p>
                <p className="text-[10px] text-ivory/55">کیلومتر</p>
              </div>
              <div className="rounded-2xl border border-gold/25 bg-night/60 p-3.5 text-center">
                <p className="text-[11px] text-ivory/65">شعاع واقعی امروز</p>
                <p className="mt-1 text-lg font-black text-ivory">{faNum(MODERN_EARTH_RADIUS_KM)}</p>
                <p className="text-[10px] text-ivory/55">کیلومتر</p>
              </div>
              <div className="rounded-2xl border border-turquoise-soft/35 bg-turquoise-soft/10 p-3.5 text-center">
                <p className="text-[11px] text-turquoise-soft">دقت سنجش</p>
                <p className="mt-1 text-lg font-black text-turquoise-soft">{faNum(biruniResult.accuracyPercent)}٪</p>
                <p className="text-[10px] text-ivory/65">تفاوت: {faNum(Math.abs(biruniResult.diffKm))} کم</p>
              </div>
            </div>
            <p className="text-xs leading-6 text-ivory/70">
              مقدار ثبت‌شدهٔ بیرونی در نندنه: {BIRUNI_NANDANA_PRESET.cubitNote}.
            </p>
          </div>
        </div>
      </section>

      {/* MODULE 2: INTERACTIVE ASTROLABE SIMULATOR */}
      <section aria-label="شبیه‌ساز اسطرلاب ایرانی" className="glass mt-8 rounded-3xl p-5 sm:p-7">
        <p className="text-xs font-bold text-turquoise-soft">آزمایش ۲ · رایانهٔ آنالوگ آسمان</p>
        <h2 className="mt-1 text-2xl font-black text-gold-bright">شبیه‌ساز سادهٔ اسطرلاب ایرانی</h2>
        <p className="mt-2 text-sm leading-7 text-ivory/85">
          شهر، فصل و ساعت خورشیدی را تغییر دهید تا صفحهٔ مشبک «عنکبوت» (Rete) بچرخد و ارتفاع خورشید از افق در آن لحظه محاسبه شود.
        </p>

        <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-center">
          {/* Interactive SVG Astrolabe */}
          <div className="lg:col-span-5">
            <svg
              viewBox="0 0 320 350"
              role="img"
              aria-label="شبیه‌ساز تعاملی اسطرلاب ایرانی با کرسی، صفحهٔ عرض جغرافیایی، عنکبوت و عضاده"
              className="mx-auto h-auto w-full max-w-[300px]"
            >
              {/* Kursi (Throne) */}
              <circle cx="160" cy="24" r="14" fill="none" stroke="#D4AF37" strokeWidth="3.5" />
              <path d="M126,64 Q160,30 194,64 Z" fill="#9E7B2F" stroke="#F4D06F" strokeWidth="2" />
              {/* Mater (Main brass body) */}
              <circle cx="160" cy="190" r="130" fill="#1A2238" stroke="#D4AF37" strokeWidth="8" />
              {/* Tympan altitude arcs (Almucantars) */}
              <circle cx="160" cy="190" r="110" fill="none" stroke="#E9C46A" strokeOpacity="0.35" strokeWidth="1" />
              <circle cx="160" cy="176" r="82" fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="1" />
              <circle cx="160" cy="162" r="52" fill="none" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1" />
              <line x1="48" y1="190" x2="272" y2="190" stroke="#E9C46A" strokeOpacity="0.4" strokeWidth="1" />
              <line x1="160" y1="78" x2="160" y2="302" stroke="#E9C46A" strokeOpacity="0.4" strokeWidth="1" />

              {/* Rotating Rete (عنکبوت) */}
              <g transform={`rotate(${solar.reteRotationDeg} 160 190)`}>
                <circle cx="160" cy="164" r="68" fill="none" stroke="#F4D06F" strokeWidth="3.5" />
                {/* Star pointers */}
                <path d="M160,96 L154,116 L166,116 Z" fill="#F4D06F" />
                <path d="M225,180 L205,176 L210,188 Z" fill="#F4D06F" />
                <path d="M98,195 L118,188 L114,200 Z" fill="#F4D06F" />
                {/* Sun dot on ecliptic */}
                <circle cx="160" cy="96" r="7" fill="#F59E0B" stroke="#FFFBEB" strokeWidth="2" />
              </g>

              {/* Alidade / Rule */}
              <g transform={`rotate(${Math.max(-85, Math.min(85, -solar.altitudeDeg))} 160 190)`}>
                <line x1="56" y1="190" x2="264" y2="190" stroke="#38BDF8" strokeWidth="3" />
              </g>

              {/* Center pin (قطب) */}
              <circle cx="160" cy="190" r="7" fill="#F4D06F" stroke="#0B1526" strokeWidth="2" />
            </svg>
          </div>

          {/* Controls & Parts Explorer */}
          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-gold/20 bg-night/50 p-3.5">
                <p className="text-xs font-bold text-turquoise-soft">انتخاب صفحهٔ عرض جغرافیایی (شهر)</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ASTROLABE_CITIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCityId(c.id)}
                      className={`min-h-9 rounded-xl border px-2.5 py-1 text-xs font-bold ${
                        c.id === activeCity.id
                          ? 'border-gold bg-gold text-night'
                          : 'border-gold/25 bg-night/60 text-ivory/80'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-gold/20 bg-night/50 p-3.5">
                <p className="text-xs font-bold text-turquoise-soft">فصل و میل خورشید</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ASTROLABE_SEASONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSeasonId(s.id)}
                      className={`min-h-9 rounded-xl border px-2.5 py-1 text-xs font-bold ${
                        s.id === activeSeason.id
                          ? 'border-gold bg-gold text-night'
                          : 'border-gold/25 bg-night/60 text-ivory/80'
                      }`}
                    >
                      {s.festival}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-night/50 p-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <label htmlFor="astrolabe-hour" className="text-ivory">ساعت خورشیدی روز</label>
                <span className="text-gold-bright">ساعت {faNum(solarHour)}:۰۰</span>
              </div>
              <input
                id="astrolabe-hour"
                type="range"
                min={6}
                max={18}
                step={0.5}
                value={solarHour}
                onChange={(e) => setSolarHour(Number(e.target.value))}
                className="mt-2 w-full accent-gold"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-ivory/80">
                  عرض جغرافیایی {activeCity.name}: <strong className="text-gold-bright">{faNum(activeCity.latitudeDeg)}° شمالی</strong>
                </span>
                <span className="rounded-full border border-turquoise-soft/35 bg-turquoise-soft/10 px-3 py-1 font-bold text-turquoise-soft">
                  {solar.isDaytime
                    ? `ارتفاع خورشید از افق: ${faNum(solar.altitudeDeg)} درجه`
                    : `خورشید زیر افق (${faNum(solar.altitudeDeg)} درجه)`}
                </span>
              </div>
            </div>

            {/* Clickable Astrolabe Parts */}
            <div className="rounded-2xl border border-gold/20 bg-night/45 p-4">
              <div className="flex flex-wrap gap-2">
                {ASTROLABE_PARTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPartId(p.id)}
                    className={`min-h-9 rounded-xl border px-3 py-1 text-xs font-bold ${
                      p.id === activePart.id
                        ? 'border-gold bg-gold text-night'
                        : 'border-gold/25 bg-night/60 text-ivory/85'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs font-bold text-turquoise-soft">{activePart.latin}</p>
              <p className="mt-1 text-xs leading-6 text-ivory/85">{activePart.role}</p>
              <p className="mt-1 text-xs leading-6 text-ivory/65">{activePart.historicalNote}</p>
            </div>
          </div>
        </div>
      </section>

      {/* MODULE 3: KHAYYAM JALALI CALENDAR VS GREGORIAN */}
      <section aria-label="مقایسهٔ دقت تقویم جلالی خیام با تقویم میلادی" className="glass mt-8 rounded-3xl p-5 sm:p-7">
        <p className="text-xs font-bold text-turquoise-soft">آزمایش ۳ · رصدخانهٔ اصفهان (۴۵۸ خورشیدی / ۱۰۷۹ م.)</p>
        <h2 className="mt-1 text-2xl font-black text-gold-bright">
          دقت تقویم جلالی خیام در برابر تقویم میلادی
        </h2>
        <p className="mt-2 text-sm leading-7 text-ivory/85">
          افق زمانی را جابه‌جا کنید تا انباشت خطای تقویم جلالی (چیدمان ۳۳ساله و قاعدهٔ اعتدال نجومی) را در برابر تقویم میلادی (گرگوری، اصلاح‌شده در ۱۵۸۲ م.) ببینید.
        </p>

        <div className="mt-4 rounded-2xl border border-gold/20 bg-night/50 p-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <label htmlFor="calendar-horizon" className="text-ivory">بازهٔ زمانی مقایسه</label>
            <span className="text-gold-bright">{faNum(drift.years)} سال</span>
          </div>
          <input
            id="calendar-horizon"
            type="range"
            min={500}
            max={10000}
            step={100}
            value={horizonYears}
            onChange={(e) => setHorizonYears(Number(e.target.value))}
            className="mt-2 w-full accent-gold"
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-turquoise-soft/35 bg-turquoise-soft/10 p-4">
              <p className="text-xs font-bold text-turquoise-soft">تقویم جلالی (قاعدهٔ نجومی اعتدال)</p>
              <p className="mt-1 text-2xl font-black text-ivory">{faNum(drift.jalaliAstroDriftDays)} روز</p>
              <p className="mt-1 text-[11px] text-ivory/70">خطای تقریبی ۱ روز در حدود ۵۰۰۰ سال</p>
            </div>
            <div className="rounded-2xl border border-gold/30 bg-night/60 p-4">
              <p className="text-xs font-bold text-gold-bright">تقویم جلالی (چرخهٔ ۳۳ساله)</p>
              <p className="mt-1 text-2xl font-black text-ivory">{faNum(drift.jalali33DriftDays)} روز</p>
              <p className="mt-1 text-[11px] text-ivory/70">
                خطای ۱ روز در هر {faNum(drift.jalaliOneDayYears)} سال
              </p>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-night/60 p-4">
              <p className="text-xs font-bold text-ivory/80">تقویم میلادی (گرگوری)</p>
              <p className="mt-1 text-2xl font-black text-ivory">{faNum(drift.gregorianDriftDays)} روز</p>
              <p className="mt-1 text-[11px] text-ivory/70">
                خطای ۱ روز در هر {faNum(drift.gregorianOneDayYears)} سال
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MODULE 4: OBSERVATORIES & SCHOLARS */}
      <section aria-label="رصدخانه‌های مراغه و سمرقند و دانشمندان نجوم ایران" className="mt-8">
        <p className="text-xs font-bold text-turquoise-soft">میراث جهانی نجوم و ریاضیات</p>
        <h2 className="mt-1 text-2xl font-black text-gold-bright">
          ستاره‌شناسان ایرانی و رصدخانه‌های مراغه و سمرقند
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {ASTRONOMY_SCHOLARS.map((s) => (
            <article key={s.id} className="glass flex flex-col justify-between rounded-2xl p-5">
              <div>
                <p className="text-xs font-bold text-turquoise-soft">{s.lifespan}</p>
                <h3 className="mt-1 text-lg font-black text-gold-bright">{s.name}</h3>
                <p className="mt-0.5 text-xs text-ivory/70">{s.observatoryOrCenter}</p>
                <p className="mt-2.5 text-xs font-bold text-ivory">{s.breakthrough}</p>
                <p className="mt-1.5 text-sm leading-7 text-ivory/85">{s.summary}</p>
                <p className="mt-2 text-xs text-turquoise-soft">ردپا در علم جهان: {s.legacyTerm}</p>
              </div>
              <p className="mt-3 border-t border-gold/15 pt-2 text-[11px] text-ivory/60">منبع: {s.source}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Historical Evidence vs Pedagogical Reading */}
      <section aria-label="مرز شواهد تاریخی و یادداشت آموزشی" className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-gold-bright">شواهد تاریخی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {ASTRONOMY_EVIDENCE_NOTES.historicalEvidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-turquoise-soft">تحلیل و یادداشت آموزشی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {ASTRONOMY_EVIDENCE_NOTES.pedagogicalReading.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
