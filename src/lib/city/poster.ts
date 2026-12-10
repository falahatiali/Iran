/** The city share poster: sizes, links, the reader's name, and the poster drawn as SVG (build time, see scripts/og.ts).
 * Only the city travels in a poster link; the optional name is drawn on the reader's own device and never sent. */
import type { Measure } from '../og/card'
import { esc, text as t, wrap } from '../og/card'
import { FIND_ICON, QUESTION_ICON, skyline } from './icons'

export type PosterSize = 'story' | 'post' | 'x'
/** the 1200×630 link preview (og:image) is drawn with the landscape layout */
export type PosterCanvas = PosterSize | 'og'

export interface PosterSpec { w: number; h: number; label: string; ratio: string }
export const POSTER_SIZES: Record<PosterSize, PosterSpec> = {
  story: { w: 1080, h: 1920, label: 'استوری اینستاگرام', ratio: '۹:۱۶' },
  post: { w: 1080, h: 1350, label: 'پست اینستاگرام', ratio: '۴:۵' },
  x: { w: 1200, h: 675, label: 'ایکس', ratio: '۱۶:۹' },
}
const CANVAS: Record<PosterCanvas, { w: number; h: number }> = { ...POSTER_SIZES, og: { w: 1200, h: 630 } }
export const POSTER_ORDER: readonly PosterSize[] = ['story', 'post', 'x']

export const isPosterSize = (s: unknown): s is PosterSize => typeof s === 'string' && Object.hasOwn(POSTER_SIZES, s)
export const posterImage = (slug: string, size: PosterSize) => `/og/city/${slug}-${size}.jpg`
export const posterPath = (slug: string, size: PosterSize) => `/city/${slug}/poster/${size}`
export const posterFileName = (latin: string, size: PosterSize) => `iiraan-${latin.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${size}.jpg`

export const NAME_MAX = 24

/** A reader's name as it may be drawn: letters, digits, spaces, ZWNJ and a few marks; at most NAME_MAX characters. */
export function sanitizeName(raw: unknown): string {
  const s = String(raw ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{M}\p{Nd}\u200C .\-ـ]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
  return [...s].slice(0, NAME_MAX).join('').trim()
}

/** The footer of a vertical poster: one layout read by the SVG (title, url) and by the client (the name between them). */
export function posterFooter(size: 'story' | 'post') {
  const { h } = POSTER_SIZES[size]
  const story = size === 'story'
  const top = h - (story ? 330 : 300)
  return { top, titleY: top + (story ? 110 : 96), nameY: h - (story ? 146 : 132), urlY: h - 76, titlePx: story ? 54 : 44, namePx: story ? 64 : 50, urlPx: story ? 32 : 28 }
}

/** Where the client writes the name on a prebuilt poster: anchor x, baseline y, size in px, max width. */
export function nameSlot(size: PosterSize): { x: number; y: number; px: number; maxW: number; align: 'center' | 'right' } {
  const { w, h } = POSTER_SIZES[size]
  if (size === 'x') return { x: w - 60, y: h - 92, px: 38, maxW: 520, align: 'right' }
  const f = posterFooter(size)
  return { x: w / 2, y: f.nameY, px: f.namePx, maxW: w - 220, align: 'center' }
}

export interface PosterLayer { name: string; span: string; line: string; soil: string; ink: string; icon: keyof typeof FIND_ICON | 'question' }
export interface PosterModel { city: string; province: string; headline: string; layers: PosterLayer[]; question?: string; url: string }

const GOLD = '#e8c873'
const IVORY = '#f6efe1'
function icon(kind: PosterLayer['icon'], x: number, y: number, size: number, fill: string) {
  const d = kind === 'question' ? QUESTION_ICON : FIND_ICON[kind]
  return `<g transform="translate(${x} ${y}) scale(${(size / 24).toFixed(3)})"><path d="${d}" fill="${fill}"/></g>`
}

/** small pebbles, the same for every render (seeded), so a poster's bytes only change with its text */
function pebbles(x: number, y: number, w: number, h: number, seed: number, ink: string) {
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const out: string[] = []
  const n = Math.round((w * h) / 9000)
  for (let i = 0; i < n; i++) {
    const rx = 2 + rnd() * 5
    out.push(`<ellipse cx="${(x + rnd() * w).toFixed(0)}" cy="${(y + rnd() * h).toFixed(0)}" rx="${rx.toFixed(1)}" ry="${(rx * (0.6 + rnd() * 0.3)).toFixed(1)}" fill="${ink}" fill-opacity="${(0.06 + rnd() * 0.1).toFixed(2)}"/>`)
  }
  return out.join('')
}

function vertical(m: PosterModel, size: 'story' | 'post', measure: Measure): string {
  const { w, h } = POSTER_SIZES[size]
  const story = size === 'story'
  const right = w - 80
  const parts: string[] = []
  const ground = story ? 620 : 455
  parts.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1f"/><stop offset="1" stop-color="#1b2c5e"/></linearGradient></defs>`)
  parts.push(`<rect width="${w}" height="${h}" fill="#070d1f"/><rect width="${w}" height="${ground}" fill="url(#sky)"/>`)
  parts.push(t(w / 2, story ? 150 : 110, 'کاوش لایه‌به‌لایه · iiraan.com', 'bold', story ? 30 : 26, '#9be7df', 'middle'))
  const titleSize = story ? 190 : 150
  parts.push(t(w / 2, story ? 345 : 255, m.city, 'black', titleSize, GOLD, 'middle'))
  parts.push(t(w / 2, story ? 430 : 322, m.headline, 'bold', story ? 44 : 36, IVORY, 'middle', 0.9))
  parts.push(skyline(w, ground))
  const foot = posterFooter(size)
  const rows = m.layers.length + (m.question ? 1 : 0)
  const band = Math.floor((foot.top - ground) / Math.max(rows, 1))
  let y = ground
  m.layers.forEach((l, i) => {
    parts.push(`<rect x="0" y="${y}" width="${w}" height="${band}" fill="${l.soil}"/>`)
    parts.push(pebbles(0, y, w, band, 17 + i * 31, l.ink === IVORY ? '#000' : '#fff'))
    parts.push(`<path d="M0 ${y}Q${w * 0.25} ${y - 6} ${w * 0.5} ${y}T${w} ${y}" stroke="#000" stroke-opacity=".18" stroke-width="3" fill="none"/>`)
    const iconSize = Math.min(64, band * 0.5)
    parts.push(icon(l.icon, right - iconSize, y + band / 2 - iconSize / 2, iconSize, l.ink))
    const tx = right - iconSize - 28
    const nameSize = story ? 34 : 28
    const lineSize = story ? 36 : 30
    parts.push(t(tx, y + band / 2 - 8, `${l.name} · ${l.span}`, 'bold', nameSize, l.ink, 'end', 0.72))
    const line = wrap(l.line, tx - 80, 1, 'black', lineSize, measure)[0]
    parts.push(t(tx, y + band / 2 + lineSize + 6, line, 'black', lineSize, l.ink))
    y += band
  })
  if (m.question) {
    parts.push(`<rect x="0" y="${y}" width="${w}" height="${band}" fill="#24170f"/>`)
    parts.push(pebbles(0, y, w, band, 991, '#fff'))
    const iconSize = Math.min(64, band * 0.5)
    parts.push(icon('question', right - iconSize, y + band / 2 - iconSize / 2, iconSize, GOLD))
    const tx = right - iconSize - 28
    parts.push(t(tx, y + band / 2 - 8, 'پرسش باز', 'bold', story ? 34 : 28, GOLD, 'end', 0.85))
    parts.push(t(tx, y + band / 2 + (story ? 42 : 36), wrap(m.question, tx - 80, 1, 'black', story ? 36 : 30, measure)[0], 'black', story ? 36 : 30, IVORY))
    y += band
  }
  // footer: «زادگاه من», the name slot (left empty: the reader's device writes it), the site
  parts.push(`<rect x="0" y="${y}" width="${w}" height="${h - y}" fill="#070d1f"/>`)
  parts.push(`<rect x="40" y="${y + 30}" width="${w - 80}" height="${h - y - 70}" rx="36" fill="none" stroke="${GOLD}" stroke-opacity=".45" stroke-width="2"/>`)
  parts.push(t(w / 2, foot.titleY, `زادگاه من · ${m.province}`, 'black', foot.titlePx, GOLD, 'middle'))
  parts.push(`<text x="${w / 2}" y="${foot.urlY}" font-family="Vazirmatn" font-weight="700" font-size="${foot.urlPx}" fill="${IVORY}" fill-opacity=".7" text-anchor="middle">${esc(m.url)}</text>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`
}

function landscape(m: PosterModel, canvas: 'x' | 'og', measure: Measure): string {
  const { w, h } = CANVAS[canvas]
  const parts: string[] = []
  const split = 600
  parts.push(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1f"/><stop offset="1" stop-color="#1b2c5e"/></linearGradient></defs>`)
  parts.push(`<rect width="${w}" height="${h}" fill="url(#sky)"/>`)
  // the soil column (left in RTL reading: the title sits on the right)
  const rows = m.layers.length + (m.question ? 1 : 0)
  const top = 150
  const band = Math.floor((h - top) / Math.max(rows, 1))
  parts.push(skyline(split, top))
  let y = top
  m.layers.forEach((l, i) => {
    parts.push(`<rect x="0" y="${y}" width="${split}" height="${band}" fill="${l.soil}"/>`)
    parts.push(pebbles(0, y, split, band, 7 + i * 13, l.ink === IVORY ? '#000' : '#fff'))
    const s = Math.min(40, band * 0.55)
    parts.push(icon(l.icon, split - 30 - s, y + band / 2 - s / 2, s, l.ink))
    parts.push(t(split - 50 - s, y + band / 2 + 10, wrap(`${l.name}: ${l.line}`, split - 110 - s, 1, 'bold', 22, measure)[0], 'bold', 22, l.ink))
    y += band
  })
  if (m.question) {
    parts.push(`<rect x="0" y="${y}" width="${split}" height="${h - y}" fill="#24170f"/>`)
    const s = Math.min(40, band * 0.55)
    parts.push(icon('question', split - 30 - s, y + band / 2 - s / 2, s, GOLD))
    parts.push(t(split - 50 - s, y + band / 2 + 10, wrap(m.question, split - 110 - s, 1, 'bold', 24, measure)[0], 'bold', 24, IVORY))
  }
  const right = w - 60
  parts.push(`<rect x="${split}" y="0" width="${w - split}" height="${h}" fill="#070d1f" fill-opacity=".55"/>`)
  parts.push(t(right, 110, 'کاوش لایه‌به‌لایه', 'bold', 28, '#9be7df'))
  parts.push(t(right, 250, m.city, 'black', 120, GOLD))
  wrap(m.headline, w - split - 100, 2, 'bold', 34, measure).forEach((l, i) => parts.push(t(right, 330 + i * 52, l, 'bold', 34, IVORY, 'end', 0.9)))
  parts.push(t(right, h - 150, `زادگاه من · ${m.province}`, 'black', 40, GOLD))
  parts.push(`<text x="${split + 40}" y="${h - 40}" font-family="Vazirmatn" font-weight="700" font-size="24" fill="${IVORY}" fill-opacity=".7" text-anchor="start">${esc(m.url)}</text>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join('')}</svg>`
}

export function posterSvg(m: PosterModel, canvas: PosterCanvas, measure: Measure): string {
  return canvas === 'story' || canvas === 'post' ? vertical(m, canvas, measure) : landscape(m, canvas, measure)
}
export const posterCanvasSize = (c: PosterCanvas) => CANVAS[c]
