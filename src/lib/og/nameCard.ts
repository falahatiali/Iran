/** Share cards of «نام تو در تاریخ»: a 1200×630 link preview and three shareable sizes (1080×1920 story, 1080×1350 post, 1200×675 wide), all drawn as SVG at build time.
 * Only what the name's page states with a source is drawn: the meaning, the attested ancient form, a Shahnameh couplet.
 * Pure: text measuring is injected. */
import { esc, GOLD, IVORY, OG_H, OG_W, star, TEAL, text, wrap, type Measure } from './card'
import { fa } from '../format'

export interface NameCard {
  slug: string
  name: string
  latin: string
  meaning?: string
  /** the attested ancient form, never a letter-by-letter rendering */
  script?: { kind: 'cuneiform' | 'pahlavi'; text: string; tr?: string }
  /** couplets of the Shahnameh that use the name */
  couplets?: number
  verse?: readonly [string, string]
  story?: string
}

/** bump when a layout changes, so scripts/og.ts redraws the cards */
export const NAME_CARD_LAYOUT = 'name-5'

/** the sizes a reader can share or save; `kind` is the folder under /og/ */
export const SHARE_SIZES = [
  { id: 'story', kind: 'name-story', w: 1080, h: 1920, label: 'استوری', hint: '۱۰۸۰×۱۹۲۰' },
  { id: 'post', kind: 'name-post', w: 1080, h: 1350, label: 'پست', hint: '۱۰۸۰×۱۳۵۰' },
  { id: 'wide', kind: 'name-wide', w: 1200, h: 675, label: 'افقی', hint: '۱۲۰۰×۶۷۵' },
] as const
export type ShareSize = (typeof SHARE_SIZES)[number]

const ACCENT = '#d9b45a'
const FONT = { cuneiform: 'Noto Sans Old Persian', pahlavi: 'Noto Sans Inscriptional Pahlavi' }
export const SCRIPT_LABEL = { cuneiform: 'به خط میخی پارسی باستان', pahlavi: 'به خط پهلوی کتیبه‌ای' }

/** the ancient form, centred; cuneiform runs left to right, Pahlavi right to left */
function ancient(cx: number, y: number, s: NonNullable<NameCard['script']>, maxWidth: number, maxSize: number) {
  const glyphs = [...s.text].length
  const size = Math.round(Math.min(maxSize, maxWidth / (glyphs * (s.kind === 'cuneiform' ? 0.95 : 0.7))))
  return `<text x="${cx}" y="${y}" font-family="${FONT[s.kind]}" font-size="${size}" fill="${GOLD}" text-anchor="middle" direction="${s.kind === 'cuneiform' ? 'ltr' : 'rtl'}">${esc(s.text)}</text>`
}

const latin = (x: number, y: number, s: string, size: number, anchor: 'start' | 'middle' | 'end') =>
  `<text x="${x}" y="${y}" font-family="Vazirmatn" font-weight="700" font-size="${size}" fill="${TEAL}" text-anchor="${anchor}" letter-spacing="${size / 8}">${esc(s.toUpperCase())}</text>`

const meaningLine = (c: NameCard) => (c.meaning ? `به معنای «${c.meaning}»` : 'ریشه و پیشینه‌اش، با منبع')

function frame(w: number, h: number, parts: string[]) {
  parts.push(`<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1530"/><stop offset="1" stop-color="#05070f"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.18" r="0.75"><stop offset="0" stop-color="${ACCENT}" stop-opacity="0.2"/><stop offset="1" stop-color="${ACCENT}" stop-opacity="0"/></radialGradient>
</defs>`)
  parts.push(`<rect width="${w}" height="${h}" fill="url(#bg)"/><rect width="${w}" height="${h}" fill="url(#glow)"/>`)
  parts.push(`<rect x="18" y="18" width="${w - 36}" height="${h - 36}" rx="28" fill="none" stroke="${ACCENT}" stroke-opacity="0.45" stroke-width="2"/>`)
  parts.push(`<rect x="30" y="30" width="${w - 60}" height="${h - 60}" rx="20" fill="none" stroke="${ACCENT}" stroke-opacity="0.15" stroke-width="1"/>`)
}

function chip(x: number, y: number, s: string, measure: Measure, parts: string[]) {
  const w = measure(s, 'bold', 24) + 40
  parts.push(`<rect x="${x - w}" y="${y - 34}" width="${w}" height="48" rx="24" fill="${ACCENT}" fill-opacity="0.12" stroke="${ACCENT}" stroke-opacity="0.5"/>`)
  parts.push(text(x - 20, y - 2, s, 'bold', 24, GOLD))
  return w + 14
}

/** 1200×630, for link previews */
export function nameCardSvg(c: NameCard, measure: Measure, H = OG_H): string {
  const parts: string[] = []
  frame(OG_W, H, parts)
  const right = OG_W - 80
  const left = 470
  const width = right - left
  parts.push(star(240, H / 2, 170, ACCENT, 0.16), star(240, H / 2, 92, ACCENT, 0.1))
  if (c.script) {
    parts.push(ancient(240, H / 2 + 7, c.script, 300, 84))
    parts.push(text(240, H / 2 + 185, SCRIPT_LABEL[c.script.kind], 'regular', 22, IVORY, 'middle', 0.7))
  }
  let y = 112
  parts.push(text(right, y, 'نام تو در تاریخ', 'bold', 28, TEAL))
  const tSize = Math.min(120, (width / Math.max(1, measure(c.name, 'black', 100))) * 100)
  y += tSize * 1.15
  parts.push(text(right, y, c.name, 'black', tSize, GOLD))
  y += 82
  parts.push(latin(right, y, c.latin, 28, 'end'))
  for (const l of wrap(meaningLine(c), width, 2, 'bold', 36, measure)) { y += 62; parts.push(text(right, y, l, 'bold', 36, IVORY)) }
  const fy = H - 64
  let cx = right
  if (c.couplets) cx -= chip(cx, fy, `در ${fa(c.couplets)} بیت شاهنامه`, measure, parts)
  if (c.script) chip(cx, fy, c.script.kind === 'cuneiform' ? 'گواهی پارسی باستان' : 'گواهی پهلوی', measure, parts)
  const brand = 'تاریخ ایران'
  const site = 'iiraan.com'
  parts.push(`<text x="80" y="${fy - 1}" font-family="Vazirmatn" font-weight="700" font-size="24" fill="${IVORY}" fill-opacity="0.7" text-anchor="start">${site}</text>`)
  parts.push(text(80 + measure(site, 'bold', 24) + 16 + measure(brand, 'black', 30), fy - 1, brand, 'black', 30, GOLD))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${H}" viewBox="0 0 ${OG_W} ${H}">${parts.join('')}</svg>`
}

/** A tall card, 1080 wide: the story (1920) and the post (1350). Vertical room is shared out by `u`, text sizes by `f`;
 * the lower part stays calm for the apps' own buttons. */
export function nameTallSvg(c: NameCard, measure: Measure, H: number): string {
  const W = 1080
  const tall = H > 1500
  const u = tall ? 1 : 0.68
  const f = tall ? 1 : 0.9
  const mid = W / 2
  const width = W - 200
  const parts: string[] = []
  frame(W, H, parts)
  parts.push(text(mid, 190 * u, 'نام تو در تاریخ ایران', 'bold', 40 * f, TEAL, 'middle'))
  const tSize = Math.min(210 * f, (width / Math.max(1, measure(c.name, 'black', 100))) * 100)
  let y: number
  if (c.script) {
    const cy = 470 * u
    parts.push(star(mid, cy, 230 * u, ACCENT, 0.18), star(mid, cy, 124 * u, ACCENT, 0.11))
    parts.push(ancient(mid, cy + 30 * u, c.script, 420, 110 * f))
    parts.push(text(mid, 755 * u, SCRIPT_LABEL[c.script.kind], 'regular', 30 * f, IVORY, 'middle', 0.72))
    if (c.script.tr) parts.push(`<text x="${mid}" y="${805 * u}" font-family="Vazirmatn" font-weight="400" font-size="${30 * f}" fill="${TEAL}" fill-opacity="0.8" text-anchor="middle">${esc(c.script.tr)}</text>`)
    y = 800 * u + tSize * 1.05
  } else {
    // no attested ancient form: the name itself sits in the medallion
    const cy = 560 * u
    parts.push(star(mid, cy, 300 * u, ACCENT, 0.16), star(mid, cy, 160 * u, ACCENT, 0.1))
    y = cy + tSize * 0.3
  }
  parts.push(text(mid, y, c.name, 'black', tSize, GOLD, 'middle'))
  y += (c.script ? 100 : 230) * (tall ? 1 : 0.62)
  parts.push(latin(mid, y, c.latin, 40 * f, 'middle'))
  for (const l of wrap(meaningLine(c), width, 3, 'bold', 52 * f, measure)) { y += 92 * f; parts.push(text(mid, y, l, 'bold', 52 * f, IVORY, 'middle')) }
  const footer = H - (tall ? 260 : 190)
  const gap = tall ? 170 : 130
  // the couplet only when it fits above the footer; otherwise the count of couplets
  if (c.verse && y + gap + 2 * 102 * f + 40 <= footer - 90) {
    y += gap
    parts.push(`<line x1="${mid - 120}" y1="${y - gap * 0.56}" x2="${mid + 120}" y2="${y - gap * 0.56}" stroke="${ACCENT}" stroke-opacity="0.5" stroke-width="2"/>`)
    for (const h of c.verse) { parts.push(text(mid, y, wrap(h, width, 1, 'nastaliq', 50 * f, measure)[0], 'nastaliq', 50 * f, IVORY, 'middle')); y += 102 * f }
    if (c.story) parts.push(text(mid, y - 20, wrap(`شاهنامهٔ فردوسی، ${c.story}`, width, 1, 'regular', 30 * f, measure)[0], 'regular', 30 * f, IVORY, 'middle', 0.65))
  } else if (c.couplets) {
    y += 110 * f
    parts.push(text(mid, y, `این نام در ${fa(c.couplets)} بیت شاهنامه آمده است`, 'bold', 40 * f, IVORY, 'middle', 0.85))
  }
  parts.push(text(mid, footer, 'نام تو در تاریخ چه می‌گوید؟', 'bold', 44 * f, GOLD, 'middle'))
  parts.push(`<text x="${mid}" y="${footer + 64}" font-family="Vazirmatn" font-weight="700" font-size="${38 * f}" fill="${IVORY}" fill-opacity="0.8" text-anchor="middle">iiraan.com/name</text>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`
}

/** the SVG of one shareable size */
export const nameShareSvg = (c: NameCard, measure: Measure, size: ShareSize) =>
  size.id === 'wide' ? nameCardSvg(c, measure, size.h) : nameTallSvg(c, measure, size.h)
