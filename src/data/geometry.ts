export type SymmetryFold = 6 | 8 | 10 | 12
export type GridSize = 1 | 2 | 3

export interface GlazePalette {
  id: 'isfahan-lapis' | 'yazd-kashan' | 'seljuk-brick' | 'night-gold'
  name: string
  subtitle: string
  background: string
  primaryFill: string
  secondaryFill: string
  accentFill: string
  strokeColor: string
  guideColor: string
}

export interface FoldMeta {
  fold: SymmetryFold
  label: string
  title: string
  monument: string
  angleDeg: number
  description: string
  mathNote: string
}

export const SYMMETRY_FOLDS: readonly FoldMeta[] = [
  {
    fold: 6,
    label: '۶-پر',
    title: 'گرهٔ شش‌ضلعی (شش‌تایی)',
    monument: 'مسجد جامع اصفهان و آرامگاه‌های ایلخانی',
    angleDeg: 60,
    description: 'ساده‌ترین و پایدارترین کاشی‌کاری دوره‌ای صفحه با زاویهٔ مرکزی ۶۰ درجه؛ بنیان بسیاری از مشبک‌های چوبی و آجری ایران.',
    mathNote: 'چرخش ۶۰ درجه‌ای؛ شبکهٔ مثلثی-شش‌ضلعی با تقارن کامل (p6m).',
  },
  {
    fold: 8,
    label: '۸-پر',
    title: 'شمسهٔ هشت‌پر (گرهٔ هشت و چلیپا)',
    monument: 'کاشی‌کاری کاشان و مسجد گوهرشاد مشهد',
    angleDeg: 45,
    description: 'از محبوب‌ترین نقوش کاشی‌های زرین‌فام کاشان؛ پیوند دو مربع هم‌مرکز با چرخش ۴۵ درجه که ستارهٔ هشت‌پر و صلیب‌های پیرامونی می‌سازد.',
    mathNote: 'زاویهٔ مرکزی ۴۵ درجه؛ نسبت شعاع داخلی به بیرونی بر پایهٔ جذر دو.',
  },
  {
    fold: 10,
    label: '۱۰-پر',
    title: 'گرهٔ ده‌تایی شبه‌بلوری (درب امام اصفهان)',
    monument: 'بقعهٔ درب امام اصفهان (سدهٔ نهم هجری / ۱۴۵۳ م.)',
    angleDeg: 36,
    description: 'شاهکار حیرت‌انگیز معماران ایرانی که ۵۰۰ سال پیش از راجر پنروز، با پنج کاشی گره و نسبت طلایی (φ) الگوی غیرتکراریِ شبه‌بلوری ساختند.',
    mathNote: 'زاویهٔ ۳۶ درجه و نسبت طلایی حدود ۱٫۶۱۸؛ مرتبط با کاشی‌کاری پنروز.',
  },
  {
    fold: 12,
    label: '۱۲-پر',
    title: 'شمسهٔ دوازده‌پر (یزد و شیراز)',
    monument: 'مسجد جامع یزد و حافظیهٔ شیراز',
    angleDeg: 30,
    description: 'اوج شکوه در گنبدخانه‌ها و سردرهای یزد و شیراز؛ ترکیب دوازده‌پرِ خورشیدی با طبل و سُرمه‌دان در اطراف شمسه.',
    mathNote: 'زاویهٔ مرکزی ۳۰ درجه؛ تقسیم دایره با پرگار و خط‌کش بدون نقاله (روش بوزجانی).',
  },
]

export const GLAZE_PALETTES: readonly GlazePalette[] = [
  {
    id: 'isfahan-lapis',
    name: 'لاجورد و فیروزهٔ اصفهان',
    subtitle: 'کاشی هفت‌رنگ و معرقِ میدان نقش جهان',
    background: '#0b1830',
    primaryFill: '#123a6f',
    secondaryFill: '#1ca3a8',
    accentFill: '#e6b84c',
    strokeColor: '#f5efe0',
    guideColor: '#4fd1c5',
  },
  {
    id: 'yazd-kashan',
    name: 'فیروزه و زرّین یزد و کاشان',
    subtitle: 'لعاب فیروزه‌ای و خاک‌رنگِ خشت کویر',
    background: '#1c1713',
    primaryFill: '#167c80',
    secondaryFill: '#c98a3b',
    accentFill: '#f3d382',
    strokeColor: '#fbf4e4',
    guideColor: '#e8b95b',
  },
  {
    id: 'seljuk-brick',
    name: 'آجری و اخرایی سلجوقی',
    subtitle: 'آجرچینی برجستهٔ برج خرقان و گنبد تاج‌الملک',
    background: '#22140e',
    primaryFill: '#8b4528',
    secondaryFill: '#c27942',
    accentFill: '#e6c28b',
    strokeColor: '#f7e6cc',
    guideColor: '#f2b880',
  },
  {
    id: 'night-gold',
    name: 'مینای شب و طلا',
    subtitle: 'تذهیب مکتب هرات و تبریز',
    background: '#090b16',
    primaryFill: '#1b2142',
    secondaryFill: '#2f3d73',
    accentFill: '#d9b45a',
    strokeColor: '#f3dc9b',
    guideColor: '#d9b45a',
  },
]

export interface Point2D {
  x: number
  y: number
}

export function polarPoint(cx: number, cy: number, radius: number, angleDeg: number): Point2D {
  const rad = (angleDeg * Math.PI) / 180
  return {
    x: Number((cx + radius * Math.cos(rad)).toFixed(2)),
    y: Number((cy + radius * Math.sin(rad)).toFixed(2)),
  }
}

export function pointsToSvgAttr(points: readonly Point2D[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(' ')
}

/** Generates a crisp N-fold Persian shamseh star polygon centered at (cx, cy). */
export function generateStarPolygon(
  cx: number,
  cy: number,
  fold: SymmetryFold,
  outerRadius: number,
  innerRatio: number,
  rotationDeg: number,
): Point2D[] {
  const safeRatio = Math.max(0.28, Math.min(0.78, innerRatio))
  const innerRadius = outerRadius * safeRatio
  const points: Point2D[] = []
  const step = 360 / (fold * 2)
  for (let i = 0; i < fold * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius
    points.push(polarPoint(cx, cy, r, rotationDeg + i * step))
  }
  return points
}

/** Generates kite-shaped girih petals (toranj / bergamot) radiating around the central star. */
export function generateRosettePetals(
  cx: number,
  cy: number,
  fold: SymmetryFold,
  outerRadius: number,
  innerRatio: number,
  rotationDeg: number,
): Point2D[][] {
  const step = 360 / fold
  const innerR = outerRadius * Math.max(0.28, Math.min(0.78, innerRatio))
  const midR = outerRadius * 0.96
  const tipR = outerRadius * 1.38
  const petals: Point2D[][] = []

  for (let i = 0; i < fold; i++) {
    const aCenter = rotationDeg + i * step
    const aLeft = aCenter - step * 0.34
    const aRight = aCenter + step * 0.34
    petals.push([
      polarPoint(cx, cy, innerR * 1.08, aCenter),
      polarPoint(cx, cy, midR, aLeft),
      polarPoint(cx, cy, tipR, aCenter),
      polarPoint(cx, cy, midR, aRight),
    ])
  }
  return petals
}

/** Generates outer interlocking girih strapwork polygons for one tile cell. */
export function generateOuterDiamonds(
  cx: number,
  cy: number,
  fold: SymmetryFold,
  outerRadius: number,
  rotationDeg: number,
): Point2D[][] {
  const step = 360 / fold
  const rInner = outerRadius * 1.02
  const rOuter = outerRadius * 1.48
  const rMid = outerRadius * 1.26
  const shapes: Point2D[][] = []

  for (let i = 0; i < fold; i++) {
    const aMid = rotationDeg + (i + 0.5) * step
    const aL = aMid - step * 0.24
    const aR = aMid + step * 0.24
    shapes.push([
      polarPoint(cx, cy, rInner, aMid),
      polarPoint(cx, cy, rMid, aL),
      polarPoint(cx, cy, rOuter, aMid),
      polarPoint(cx, cy, rMid, aR),
    ])
  }
  return shapes
}

export interface GeometryStudioParams {
  fold: SymmetryFold
  gridSize: GridSize
  palette: GlazePalette
  rotationDeg: number
  strokeWidth: number
  starDepth: number
  showGuides: boolean
}

export function buildGeometrySvgString(params: GeometryStudioParams): string {
  const { fold, gridSize, palette, rotationDeg, strokeWidth, starDepth, showGuides } = params
  const canvasSize = 900
  const cell = canvasSize / gridSize
  const baseRadius = cell * 0.31

  const tileFragments: string[] = []

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const cx = col * cell + cell / 2
      const cy = row * cell + cell / 2

      const star = generateStarPolygon(cx, cy, fold, baseRadius, starDepth, rotationDeg)
      const innerStar = generateStarPolygon(cx, cy, fold, baseRadius * 0.52, 0.55, rotationDeg + 180 / fold)
      const petals = generateRosettePetals(cx, cy, fold, baseRadius, starDepth, rotationDeg)
      const diamonds = generateOuterDiamonds(cx, cy, fold, baseRadius, rotationDeg)

      const cellParts: string[] = []
      cellParts.push(
        `<rect x="${(col * cell).toFixed(2)}" y="${(row * cell).toFixed(2)}" width="${cell.toFixed(2)}" height="${cell.toFixed(2)}" fill="${palette.background}" stroke="${palette.strokeColor}" stroke-opacity="0.14" stroke-width="1"/>`,
      )

      for (const d of diamonds) {
        cellParts.push(
          `<polygon points="${pointsToSvgAttr(d)}" fill="${palette.primaryFill}" stroke="${palette.strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`,
        )
      }

      for (const p of petals) {
        cellParts.push(
          `<polygon points="${pointsToSvgAttr(p)}" fill="${palette.secondaryFill}" stroke="${palette.strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`,
        )
      }

      cellParts.push(
        `<polygon points="${pointsToSvgAttr(star)}" fill="${palette.accentFill}" stroke="${palette.strokeColor}" stroke-width="${strokeWidth}" stroke-linejoin="round"/>`,
      )
      cellParts.push(
        `<polygon points="${pointsToSvgAttr(innerStar)}" fill="${palette.primaryFill}" stroke="${palette.strokeColor}" stroke-width="${Math.max(1, strokeWidth * 0.8).toFixed(2)}" stroke-linejoin="round"/>`,
      )
      cellParts.push(
        `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(baseRadius * 0.14).toFixed(2)}" fill="${palette.accentFill}" stroke="${palette.strokeColor}" stroke-width="${Math.max(1, strokeWidth * 0.65).toFixed(2)}"/>`,
      )

      if (showGuides) {
        cellParts.push(
          `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${baseRadius.toFixed(2)}" fill="none" stroke="${palette.guideColor}" stroke-dasharray="6 5" stroke-opacity="0.6" stroke-width="1.2"/>`,
        )
        cellParts.push(
          `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(baseRadius * 1.38).toFixed(2)}" fill="none" stroke="${palette.guideColor}" stroke-dasharray="4 6" stroke-opacity="0.4" stroke-width="1"/>`,
        )
        for (let i = 0; i < fold; i++) {
          const pEnd = polarPoint(cx, cy, baseRadius * 1.48, rotationDeg + (i * 360) / fold)
          cellParts.push(
            `<line x1="${cx.toFixed(2)}" y1="${cy.toFixed(2)}" x2="${pEnd.x}" y2="${pEnd.y}" stroke="${palette.guideColor}" stroke-opacity="0.32" stroke-width="1"/>`,
          )
        }
      }

      tileFragments.push(cellParts.join('\n'))
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasSize}" height="${canvasSize}" viewBox="0 0 ${canvasSize} ${canvasSize}">
  <rect width="${canvasSize}" height="${canvasSize}" fill="${palette.background}"/>
  ${tileFragments.join('\n  ')}
  <rect x="10" y="10" width="${canvasSize - 20}" height="${canvasSize - 20}" fill="none" stroke="${palette.accentFill}" stroke-opacity="0.45" stroke-width="2"/>
  <text x="${canvasSize - 24}" y="${canvasSize - 22}" text-anchor="end" fill="${palette.strokeColor}" fill-opacity="0.72" font-size="16" font-family="Vazirmatn, sans-serif">iiraan.com/geometry</text>
</svg>`
}
