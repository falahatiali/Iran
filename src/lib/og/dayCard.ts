/* The birthday share card in three sizes: a story (9:16), a post (4:5) and an X/Twitter card (16:9). One big line,
 * two or three small ones, a faint girih lattice behind, iiraan.com at the foot. Pure: text measuring is injected, as
 * in card.ts, so the same drawing serves the runtime route and the tests. */
import { esc, GOLD, IVORY, star, TEAL, text, wrap, type Measure } from './card'

export const DAY_CARD_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  x: { w: 1200, h: 675, label: 'ایکس' },
} as const
export type DayCardSize = keyof typeof DAY_CARD_SIZES
export const isDayCardSize = (s: unknown): s is DayCardSize => typeof s === 'string' && Object.hasOwn(DAY_CARD_SIZES, s)

/** What a card says; every line is built from the day's own data (lib/birthday/cardText.ts). */
export interface DayCardText {
  kicker: string
  /** the reader's own name, already cleaned (lib/birthday/cardName.ts) */
  name: string | null
  /** «من آبان‌روزم» */
  big: string
  /** two or three short lines */
  lines: string[]
  /** «iiraan.com/birthday» */
  site: string
  /** the frame and glow colour; gold by default */
  accent?: string
}

interface Layout { pad: number; top: number; bottom: number; kicker: number; name: number; big: number; small: number; star: number }
const LAYOUT: Record<DayCardSize, Layout> = {
  // a story keeps clear of the app's own bars at the top and the reply box at the bottom
  story: { pad: 110, top: 260, bottom: 300, kicker: 44, name: 66, big: 150, small: 52, star: 420 },
  post: { pad: 100, top: 130, bottom: 170, kicker: 36, name: 54, big: 120, small: 42, star: 360 },
  x: { pad: 90, top: 70, bottom: 105, kicker: 28, name: 40, big: 88, small: 31, star: 230 },
}

/** A faint girih lattice: an eight-pointed star in each tile, its points run out to the tile's edges. */
function girih(id: string, tile: number, color: string): string {
  const c = tile / 2
  const r = tile * 0.24
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.7 : r
    return [c + rr * Math.cos(a), c + rr * Math.sin(a)] as const
  })
  const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const rays = pts.filter((_, i) => i % 2 === 0).map(([x, y]) => {
    const dx = x - c, dy = y - c
    const k = c / Math.max(Math.abs(dx), Math.abs(dy))
    return `M${x.toFixed(1)} ${y.toFixed(1)}L${(c + dx * k).toFixed(1)} ${(c + dy * k).toFixed(1)}`
  }).join('')
  return `<pattern id="${id}" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><g fill="none" stroke="${color}" stroke-width="1.6"><polygon points="${poly}"/><path d="${rays}"/><rect x="0" y="0" width="${tile}" height="${tile}"/></g></pattern>`
}

/** The card as an SVG document. */
export function dayCardSvg(card: DayCardText, size: DayCardSize, measure: Measure): string {
  const { w: W, h: H } = DAY_CARD_SIZES[size]
  const L = LAYOUT[size]
  const accent = card.accent ?? GOLD
  const width = W - 2 * L.pad
  const mid = W / 2

  // the big line: as large as fits in two lines
  let bigSize = L.big
  let big = wrap(card.big, width, 2, 'black', bigSize, measure)
  while (bigSize > L.big * 0.6 && (big.length > 1 && measure(card.big, 'black', bigSize) < width * 1.15 || big.some((l) => measure(l, 'black', bigSize) > width))) {
    bigSize -= 4
    big = wrap(card.big, width, 2, 'black', bigSize, measure)
  }
  const name = card.name ? wrap(card.name, width, 1, 'black', L.name, measure)[0] : null
  const small = card.lines.slice(0, 3).flatMap((l) => wrap(l, width, 2, 'regular', L.small, measure))

  // the block's height, so it sits in the middle of the safe area
  const kickerH = L.kicker * 1.9
  const nameH = name ? L.name * 1.6 : 0
  const bigH = big.length * bigSize * 1.32
  const ruleH = L.small * 1.4
  const smallH = small.length * L.small * 1.75
  const block = kickerH + nameH + bigH + ruleH + smallH
  let y = L.top + Math.max(0, (H - L.top - L.bottom - block) / 2)
  const cy = y + kickerH + nameH + bigH / 2

  const parts: string[] = []
  parts.push(`<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#0f1b40"/><stop offset="0.55" stop-color="#0a1230"/><stop offset="1" stop-color="#04070f"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="${(cy / H).toFixed(3)}" r="0.6"><stop offset="0" stop-color="#2ec4b6" stop-opacity="0.2"/><stop offset="0.55" stop-color="#2ec4b6" stop-opacity="0.04"/><stop offset="1" stop-color="#2ec4b6" stop-opacity="0"/></radialGradient>
<radialGradient id="fadeMask" cx="0.5" cy="${(cy / H).toFixed(3)}" r="0.75"><stop offset="0" stop-color="#fff" stop-opacity="0.25"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></radialGradient>
<mask id="m"><rect width="${W}" height="${H}" fill="url(#fadeMask)"/></mask>
${girih('g', size === 'x' ? 120 : 150, accent)}
</defs>`)
  parts.push(`<rect width="${W}" height="${H}" fill="url(#bg)"/>`)
  parts.push(`<rect width="${W}" height="${H}" fill="url(#g)" opacity="0.075" mask="url(#m)"/>`)
  parts.push(`<rect width="${W}" height="${H}" fill="url(#glow)"/>`)
  parts.push(star(mid, cy, L.star, accent, 0.12), star(mid, cy, L.star * 0.55, accent, 0.08))
  const inset = size === 'x' ? 18 : 26
  parts.push(`<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - 2 * inset}" rx="${inset + 8}" fill="none" stroke="${accent}" stroke-opacity="0.5" stroke-width="2.5"/>`)
  parts.push(`<rect x="${inset + 12}" y="${inset + 12}" width="${W - 2 * inset - 24}" height="${H - 2 * inset - 24}" rx="${inset}" fill="none" stroke="${accent}" stroke-opacity="0.16" stroke-width="1.2"/>`)

  y += L.kicker * 1.2
  parts.push(text(mid, y, card.kicker, 'bold', L.kicker, TEAL, 'middle'))
  y += L.kicker * 0.7
  if (name) { y += L.name * 1.3; parts.push(text(mid, y, name, 'black', L.name, IVORY, 'middle')); y += L.name * 0.3 }
  for (const l of big) { y += bigSize * 1.32; parts.push(text(mid, y - bigSize * 0.18, l, 'black', bigSize, GOLD, 'middle')) }
  // a small rule with a lozenge, between the big line and the small ones
  y += ruleH * 0.55
  const rw = Math.min(width * 0.5, 260)
  const d = L.small * 0.22
  parts.push(`<g stroke="${accent}" stroke-opacity="0.55" stroke-width="2"><path d="M${mid - rw / 2} ${y}H${mid - d * 2}M${mid + d * 2} ${y}H${mid + rw / 2}"/></g><path d="M${mid} ${y - d}L${mid + d} ${y}L${mid} ${y + d}L${mid - d} ${y}Z" fill="${accent}" fill-opacity="0.8"/>`)
  y += ruleH * 0.45
  for (const l of small) { y += L.small * 1.75; parts.push(text(mid, y - L.small * 0.35, l, 'regular', L.small, IVORY, 'middle', 0.88)) }

  // the foot: brand and address
  const fy = H - L.bottom * (size === 'story' ? 0.62 : 0.52)
  const brandSize = L.small * 0.95
  const siteSize = L.small * 0.78
  parts.push(text(mid, fy - siteSize * 1.25, 'تاریخ ایران', 'black', brandSize, GOLD, 'middle'))
  parts.push(`<text x="${mid}" y="${fy + siteSize * 0.35}" font-family="Vazirmatn" font-weight="700" font-size="${siteSize}" fill="${IVORY}" fill-opacity="0.72" text-anchor="middle" direction="ltr">${esc(card.site)}</text>`)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`
}
