import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  GLAZE_PALETTES,
  SYMMETRY_FOLDS,
  buildGeometrySvgString,
  generateOuterDiamonds,
  generateRosettePetals,
  generateStarPolygon,
  pointsToSvgAttr,
  polarPoint,
  type GridSize,
  type SymmetryFold,
} from '../data/geometry'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/geometry')({
  head: () =>
    seo({
      title: 'کارگاه تعاملی گره‌چینی و کاشی‌کاری ایرانی: طراحی شمسه و گرهٔ شبه‌بلوری',
      description: 'کارگاه تعاملی گره‌چینی و کاشی‌کاری ایرانی: شمسهٔ ۶ تا ۱۲ پر و گرهٔ شبه‌بلوری اصفهان را با رنگ‌بندی تاریخی طراحی کنید و فایل SVG و PNG دانلود بگیرید.',
      path: '/geometry',
    }),
  component: GeometryWorkshopPage,
})

function GeometryWorkshopPage() {
  const [fold, setFold] = useState<SymmetryFold>(10)
  const [gridSize, setGridSize] = useState<GridSize>(2)
  const [paletteId, setPaletteId] = useState<(typeof GLAZE_PALETTES)[number]['id']>('isfahan-lapis')
  const [rotationDeg, setRotationDeg] = useState<number>(0)
  const [strokeWidth, setStrokeWidth] = useState<number>(2.2)
  const [starDepth, setStarDepth] = useState<number>(0.48)
  const [showGuides, setShowGuides] = useState<boolean>(true)
  const [exportNote, setExportNote] = useState<string>('')

  const palette = useMemo(
    () => GLAZE_PALETTES.find((p) => p.id === paletteId) ?? GLAZE_PALETTES[0],
    [paletteId],
  )
  const foldMeta = useMemo(
    () => SYMMETRY_FOLDS.find((f) => f.fold === fold) ?? SYMMETRY_FOLDS[2],
    [fold],
  )

  const canvasSize = 600
  const cell = canvasSize / gridSize
  const baseRadius = cell * 0.31

  const tiles = useMemo(() => {
    const items: {
      key: string
      cx: number
      cy: number
      col: number
      row: number
      star: string
      innerStar: string
      petals: string[]
      diamonds: string[]
      rays: { x2: number; y2: number }[]
    }[] = []

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const cx = col * cell + cell / 2
        const cy = row * cell + cell / 2
        const star = pointsToSvgAttr(generateStarPolygon(cx, cy, fold, baseRadius, starDepth, rotationDeg))
        const innerStar = pointsToSvgAttr(
          generateStarPolygon(cx, cy, fold, baseRadius * 0.52, 0.55, rotationDeg + 180 / fold),
        )
        const petals = generateRosettePetals(cx, cy, fold, baseRadius, starDepth, rotationDeg).map(pointsToSvgAttr)
        const diamonds = generateOuterDiamonds(cx, cy, fold, baseRadius, rotationDeg).map(pointsToSvgAttr)
        const rays = Array.from({ length: fold }, (_, i) => {
          const p = polarPoint(cx, cy, baseRadius * 1.48, rotationDeg + (i * 360) / fold)
          return { x2: p.x, y2: p.y }
        })
        items.push({ key: `${row}-${col}`, cx, cy, col, row, star, innerStar, petals, diamonds, rays })
      }
    }
    return items
  }, [baseRadius, cell, fold, gridSize, rotationDeg, starDepth])

  const handleDownloadSvg = () => {
    const svg = buildGeometrySvgString({
      fold,
      gridSize,
      palette,
      rotationDeg,
      strokeWidth,
      starDepth,
      showGuides,
    })
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `iiraan-girih-${fold}fold-${gridSize}x${gridSize}.svg`
    a.click()
    URL.revokeObjectURL(url)
    setExportNote('فایل برداری SVG با امضای iiraan.com/geometry دانلود شد.')
  }

  const handleDownloadPng = () => {
    const svg = buildGeometrySvgString({
      fold,
      gridSize,
      palette,
      rotationDeg,
      strokeWidth,
      starDepth,
      showGuides,
    })
    const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 900
      canvas.height = 900
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, 900, 900)
        const pngUrl = canvas.toDataURL('image/png')
        const a = document.createElement('a')
        a.href = pngUrl
        a.download = `iiraan-girih-${fold}fold-${gridSize}x${gridSize}.png`
        a.click()
        setExportNote('تصویر PNG با کیفیت ۹۰۰×۹۰۰ پیکسل دانلود شد.')
      }
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
      {/* Hero */}
      <section className="rounded-3xl border border-gold/25 bg-gradient-to-br from-slate-950/90 via-indigo-950/60 to-slate-950/90 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full border border-gold/35 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
            کارگاه هندسهٔ معماری ایران • برداری و بدون کتابخانهٔ خارجی
          </span>
          <div className="flex flex-wrap gap-2 text-xs">
            <Link
              to="/luminary/$slug"
              params={{ slug: 'abu-al-wafa' }}
              className="rounded-full border border-turquoise/35 bg-turquoise/10 px-3 py-1 font-medium text-turquoise transition hover:bg-turquoise/20"
            >
              ابوالوفا بوزجانی ↗
            </Link>
            <Link
              to="/arts"
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-200 transition hover:border-gold/40"
            >
              هنرهای ایران ↗
            </Link>
            <Link
              to="/engineering"
              className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-200 transition hover:border-gold/40"
            >
              مهندسی بومی ↗
            </Link>
          </div>
        </div>

        <h1 className="mt-4 text-2xl font-black tracking-tight text-amber-50 sm:text-4xl">
          کارگاه تعاملی گره‌چینی و کاشی‌کاری ایرانی
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">
          شمسه‌های ۶، ۸، ۱۰ و ۱۲ پر ایرانی را با پالت‌های لعاب اصفهان، یزد، کاشان و آجر سلجوقی طراحی کنید، خطوط راهنمای پرگار و خط‌کش را ببینید و طرح خود را به‌صورت SVG یا PNG دانلود کنید.
        </p>
      </section>

      {/* Studio Workspace */}
      <section className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 rounded-3xl border border-white/10 bg-slate-950/85 p-5 lg:col-span-5">
          {/* Symmetry Fold */}
          <div>
            <div className="text-xs font-extrabold text-amber-100">تعداد پرِ شمسه (تقارن چرخشی)</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {SYMMETRY_FOLDS.map((item) => (
                <button
                  key={item.fold}
                  type="button"
                  data-testid={`geometry-fold-${item.fold}`}
                  onClick={() => setFold(item.fold)}
                  className={`rounded-xl border px-3 py-2 text-right transition ${
                    fold === item.fold
                      ? 'border-gold bg-gold/20 text-amber-50'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-gold/40'
                  }`}
                >
                  <div className="text-sm font-black">{item.label}</div>
                  <div className="text-[11px] text-slate-400">زاویه {item.angleDeg}°</div>
                </button>
              ))}
            </div>
          </div>

          {/* Grid Size */}
          <div>
            <div className="text-xs font-extrabold text-amber-100">شبکهٔ کاشی‌کاری (تکرار در صفحه)</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  data-testid={`geometry-grid-${g}`}
                  onClick={() => setGridSize(g)}
                  className={`rounded-xl border py-2 text-xs font-bold transition ${
                    gridSize === g
                      ? 'border-turquoise bg-turquoise/20 text-teal-50'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-turquoise/40'
                  }`}
                >
                  {g}×{g}
                </button>
              ))}
            </div>
          </div>

          {/* Glaze Palettes */}
          <div>
            <div className="text-xs font-extrabold text-amber-100">پالت لعاب و آجر تاریخی</div>
            <div className="mt-2 grid gap-2">
              {GLAZE_PALETTES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-testid={`geometry-palette-${p.id}`}
                  onClick={() => setPaletteId(p.id)}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 text-right transition ${
                    palette.id === p.id
                      ? 'border-gold bg-gold/15 text-amber-50'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-gold/35'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{p.name}</div>
                    <div className="text-[11px] text-slate-400">{p.subtitle}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {[p.primaryFill, p.secondaryFill, p.accentFill].map((hex) => (
                      <span
                        key={hex}
                        style={{ backgroundColor: hex }}
                        className="h-4 w-4 rounded-full border border-white/25"
                      />
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Sliders */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">زاویهٔ چرخش</span>
                <span className="font-mono text-gold">{rotationDeg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                step={1}
                value={rotationDeg}
                data-testid="geometry-rotation-slider"
                onChange={(e) => setRotationDeg(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-400"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">ضخامت بندکشی (خط گره)</span>
                <span className="font-mono text-gold">{strokeWidth.toFixed(1)}px</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={5}
                step={0.2}
                value={strokeWidth}
                data-testid="geometry-stroke-slider"
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-400"
              />
            </label>

            <label className="block">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-200">عمق پرهای ستاره</span>
                <span className="font-mono text-gold">{Math.round(starDepth * 100)}٪</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={0.74}
                step={0.02}
                value={starDepth}
                data-testid="geometry-depth-slider"
                onChange={(e) => setStarDepth(Number(e.target.value))}
                className="mt-1.5 w-full accent-amber-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between pt-1 text-xs font-semibold text-slate-200">
              <span>نمایش خطوط راهنمای هندسی (پرگار و خط‌کش)</span>
              <input
                type="checkbox"
                checked={showGuides}
                data-testid="geometry-guides-toggle"
                onChange={(e) => setShowGuides(e.target.checked)}
                className="h-4 w-4 accent-teal-400"
              />
            </label>
          </div>

          {/* Export Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              data-testid="geometry-download-svg"
              onClick={handleDownloadSvg}
              className="flex-1 rounded-xl border border-gold/50 bg-gold/20 px-4 py-2.5 text-xs font-extrabold text-amber-50 transition hover:bg-gold/30"
            >
              دانلود برداری SVG
            </button>
            <button
              type="button"
              data-testid="geometry-download-png"
              onClick={handleDownloadPng}
              className="flex-1 rounded-xl border border-turquoise/50 bg-turquoise/20 px-4 py-2.5 text-xs font-extrabold text-teal-50 transition hover:bg-turquoise/30"
            >
              دانلود تصویر PNG
            </button>
          </div>
          {exportNote && (
            <p data-testid="geometry-export-note" className="text-xs text-turquoise">
              {exportNote}
            </p>
          )}
        </div>

        {/* Live SVG Canvas */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div className="rounded-3xl border border-gold/25 bg-slate-950/90 p-4 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span data-testid="geometry-active-label" className="font-extrabold text-gold">
                {foldMeta.title} • شبکهٔ {gridSize}×{gridSize}
              </span>
              <span className="text-slate-400">{foldMeta.monument}</span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10">
              <svg
                data-testid="geometry-canvas"
                viewBox={`0 0 ${canvasSize} ${canvasSize}`}
                className="block aspect-square w-full"
                role="img"
                aria-label={`طرح گره‌چینی ${foldMeta.title}`}
              >
                <rect width={canvasSize} height={canvasSize} fill={palette.background} />
                {tiles.map((t) => (
                  <g key={t.key}>
                    <rect
                      x={t.col * cell}
                      y={t.row * cell}
                      width={cell}
                      height={cell}
                      fill={palette.background}
                      stroke={palette.strokeColor}
                      strokeOpacity="0.14"
                      strokeWidth="1"
                    />
                    {t.diamonds.map((pts, i) => (
                      <polygon
                        key={`d-${i}`}
                        points={pts}
                        fill={palette.primaryFill}
                        stroke={palette.strokeColor}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                      />
                    ))}
                    {t.petals.map((pts, i) => (
                      <polygon
                        key={`p-${i}`}
                        points={pts}
                        fill={palette.secondaryFill}
                        stroke={palette.strokeColor}
                        strokeWidth={strokeWidth}
                        strokeLinejoin="round"
                      />
                    ))}
                    <polygon
                      points={t.star}
                      fill={palette.accentFill}
                      stroke={palette.strokeColor}
                      strokeWidth={strokeWidth}
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={t.innerStar}
                      fill={palette.primaryFill}
                      stroke={palette.strokeColor}
                      strokeWidth={Math.max(1, strokeWidth * 0.8)}
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={t.cx}
                      cy={t.cy}
                      r={baseRadius * 0.14}
                      fill={palette.accentFill}
                      stroke={palette.strokeColor}
                      strokeWidth={Math.max(1, strokeWidth * 0.65)}
                    />
                    {showGuides && (
                      <g data-testid="geometry-guides-layer">
                        <circle
                          cx={t.cx}
                          cy={t.cy}
                          r={baseRadius}
                          fill="none"
                          stroke={palette.guideColor}
                          strokeDasharray="6 5"
                          strokeOpacity="0.6"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx={t.cx}
                          cy={t.cy}
                          r={baseRadius * 1.38}
                          fill="none"
                          stroke={palette.guideColor}
                          strokeDasharray="4 6"
                          strokeOpacity="0.4"
                          strokeWidth="1"
                        />
                        {t.rays.map((r, i) => (
                          <line
                            key={`r-${i}`}
                            x1={t.cx}
                            y1={t.cy}
                            x2={r.x2}
                            y2={r.y2}
                            stroke={palette.guideColor}
                            strokeOpacity="0.32"
                            strokeWidth="1"
                          />
                        ))}
                      </g>
                    )}
                  </g>
                ))}
                <text
                  x={canvasSize - 18}
                  y={canvasSize - 16}
                  textAnchor="end"
                  fill={palette.strokeColor}
                  fillOpacity="0.68"
                  fontSize="13"
                  fontFamily="Vazirmatn, sans-serif"
                >
                  iiraan.com/geometry
                </text>
              </svg>
            </div>
          </div>

          {/* Active Fold Math & History Card */}
          <div className="rounded-3xl border border-turquoise/25 bg-slate-950/85 p-5">
            <h2 className="text-base font-extrabold text-teal-100">ریاضیات و تاریخچهٔ {foldMeta.title}</h2>
            <p className="mt-2 text-xs leading-7 text-slate-300">{foldMeta.description}</p>
            <div className="mt-3 rounded-xl border border-turquoise/20 bg-turquoise/10 p-3 text-xs font-medium text-teal-100">
              نکتهٔ هندسی: {foldMeta.mathNote}
            </div>
          </div>
        </div>
      </section>

      {/* Historical & Mathematical Deep Dive: Buzjani & Darb-e Imam */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border border-emerald-400/25 bg-emerald-950/20 p-5">
          <h3 className="text-sm font-extrabold text-emerald-300">شواهد تاریخی: بوزجانی و درب امام</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">
            ابوالوفا بوزجانی در سدهٔ چهارم هجری کتاب «فی ما یحتاج الیه الصانع من اعمال الهندسه» را مستقیم برای معماران و کاشی‌کاران نوشت. در سدهٔ نهم هجری (۱۴۵۳ م.) استادکاران بقعهٔ درب امام اصفهان با پنج کاشی گره به الگوی شبه‌بلوری ده‌تایی دست یافتند که پژوهش پیتر لو و پل اشتاینهارت (۲۰۰۷) آن را پانصد سال پیش‌تر از کشف پنروز مستند کرد.
          </p>
        </article>
        <article className="rounded-2xl border border-gold/25 bg-amber-950/20 p-5">
          <h3 className="text-sm font-extrabold text-gold">خوانش فکری: پیوند دانش و پیشه</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">
            همکاری مستقیم ریاضی‌دانانی چون بوزجانی و کاشانی با استادکاران آزادِ بازار و کارگاه‌ها نشان می‌دهد زمانی که علم نظری و مهارت خصوصی بی‌واسطه در گفت‌وگو باشند، زیبایی و فناوری هم‌زمان اوج می‌گیرند.
          </p>
        </article>
        <article className="rounded-2xl border border-turquoise/25 bg-cyan-950/20 p-5">
          <h3 className="text-sm font-extrabold text-turquoise">معنای امروز: الگوریتم در کاشی</h3>
          <p className="mt-2 text-xs leading-7 text-slate-200">
            گره‌چینی ایرانی عملاً یک نظام طراحی پارامتریک و الگوریتمی پیشامدرن است؛ از همین قواعد سادهٔ پرگار و خط‌کش امروز در طراحی گرافیک، معماری و علم مواد (شبه‌بلورها) بهره می‌برند.
          </p>
        </article>
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-slate-950/75 p-5">
        <h3 className="text-xs font-bold text-slate-300">منابع علمی</h3>
        <ul className="mt-2 list-disc space-y-1 pr-5 text-xs text-slate-400">
          <li>ابوالوفا محمد بن محمد بوزجانی، فی ما یحتاج الیه الصانع من اعمال الهندسه (ترجمهٔ فارسی، سدهٔ چهارم هجری)</li>
          <li>Lu, P. J., & Steinhardt, P. J. (2007), Decagonal and Quasi-Crystalline Tilings in Medieval Islamic Architecture, Science 315(5815)</li>
        </ul>
      </section>
    </main>
  )
}
