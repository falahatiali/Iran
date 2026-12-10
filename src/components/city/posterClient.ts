/* Posters of generated cities, drawn on the reader's device with the same SVG layout as the build-time posters
 * (src/lib/city/poster.ts). Vazirmatn is embedded in the SVG as data, so the rasterised image uses it even though
 * an SVG loaded as an image cannot see the page's fonts. Nothing is sent to the server. Browser only. */
import type { City } from '../../data/cities/types'
import { posterSvg, posterCanvasSize, type PosterCanvas } from '../../lib/city/poster'
import { posterModel } from '../../lib/city/posterModel'
import type { FontFace, Measure } from '../../lib/og/card'

const FONT_FILES: Record<'regular' | 'bold' | 'black', string> = {
  regular: '/fonts/Vazirmatn-Regular.woff2',
  bold: '/fonts/Vazirmatn-Bold.woff2',
  black: '/fonts/Vazirmatn-Black.woff2',
}
const WEIGHT: Record<string, number> = { regular: 400, bold: 700, black: 900 }

let fontsPromise: Promise<string> | null = null
function embeddedFontCss(): Promise<string> {
  fontsPromise ??= Promise.all(Object.entries(FONT_FILES).map(async ([face, url]) => {
    const buf = await (await fetch(url)).arrayBuffer()
    let bin = ''
    const bytes = new Uint8Array(buf)
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return `@font-face{font-family:Vazirmatn;font-weight:${WEIGHT[face]};src:url(data:font/woff2;base64,${btoa(bin)})}`
  })).then((rules) => rules.join(''))
  return fontsPromise
}

async function canvasMeasure(): Promise<Measure> {
  try { await document.fonts.ready } catch { /* measure with what is there */ }
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  return (text, face: FontFace, size) => {
    g.font = `${WEIGHT[face] ?? 400} ${size}px Vazirmatn, Tahoma, sans-serif`
    return g.measureText(text).width
  }
}

/** Browsers draw SVG-as-image RTL text with the anchor on the logical side: an rtl run with text-anchor="end"
 * grows to the right of x and runs off the poster, while resvg (the build-time renderer) grows it to the left.
 * Swapping end and start on rtl <text> elements makes the browser lay the text out exactly like resvg. */
export function browserRtlAnchors(svg: string): string {
  return svg.replace(/<text\b[^>]*>/g, (tag) => {
    if (!/direction="rtl"/.test(tag)) return tag
    return tag.replace(/text-anchor="(end|start)"/, (_m, a: string) => `text-anchor="${a === 'end' ? 'start' : 'end'}"`)
  })
}

const cache = new Map<string, Promise<Blob>>()

/** JPEG of the poster for a generated city (without the reader's name). */
export function clientPosterBlob(city: City, canvas: PosterCanvas, nowYear: number): Promise<Blob> {
  const key = `${city.slug}|${canvas}|${nowYear}`
  let hit = cache.get(key)
  if (!hit) {
    hit = (async () => {
      const [css, measure] = await Promise.all([embeddedFontCss(), canvasMeasure()])
      let svg = posterSvg(posterModel(city, nowYear), canvas, measure)
      svg = svg.replace(/^(<svg[^>]*>)/, `$1<defs><style>${css}</style></defs>`)
      svg = browserRtlAnchors(svg)
      const { w, h } = posterCanvasSize(canvas)
      const img = new Image()
      img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
      await img.decode()
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      c.getContext('2d')!.drawImage(img, 0, 0, w, h)
      URL.revokeObjectURL(img.src)
      return new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('poster'))), 'image/jpeg', 0.88))
    })()
    cache.set(key, hit)
  }
  return hit
}
