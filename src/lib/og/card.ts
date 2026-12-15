/** Social preview cards (og:image), drawn as SVG at build time. Pure: text measuring is injected. */

export type OgKind = 'king' | 'dynasty' | 'era' | 'place' | 'event' | 'ghazal' | 'bustan' | 'golestan' | 'quote' | 'birthday' | 'twin' | 'compare' | 'passport' | 'name' | 'name-story' | 'name-post' | 'name-wide' | 'city' | 'game'

export interface OgCard {
  kind: OgKind
  /** file id under /og/<kind>/, without extension */
  id: string
  kicker: string
  title: string
  sub?: string
  /** short facts in the footer, e.g. a reign */
  chips?: string[]
  /** site-relative path of a licensed photo from public/ */
  photo?: string
  /** two hemistichs, set large in nastaliq */
  verse?: readonly [string, string]
  /** a verbatim (translated) quote and its citation */
  quote?: { text: string; cite: string; note?: string }
  /** frame colour; defaults to gold */
  accent?: string
}

export type FontFace = 'regular' | 'bold' | 'black' | 'nastaliq'
export type Measure = (text: string, face: FontFace, size: number) => number

export const OG_W = 1200
export const OG_H = 630

/** Site-relative URL of a card's image. */
export const ogImage = (kind: OgKind, id: string | number) => `/og/${kind}/${id}.jpg`

const FAMILY: Record<FontFace, { family: string; weight: number }> = {
  regular: { family: 'Vazirmatn', weight: 400 },
  bold: { family: 'Vazirmatn', weight: 700 },
  black: { family: 'Vazirmatn', weight: 900 },
  nastaliq: { family: 'Noto Nastaliq Urdu', weight: 500 },
}

const RLM = '\u200F'
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Greedy word wrap to `width`; the last kept line ends in an ellipsis when text is cut. */
export function wrap(text: string, width: number, maxLines: number, face: FontFace, size: number, measure: Measure): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (!line || measure(next, face, size) <= width) { line = next; continue }
    lines.push(line)
    line = w
  }
  if (line) lines.push(line)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  let last = kept[maxLines - 1]
  while (last.includes(' ') && measure(`${last}…`, face, size) > width) last = last.slice(0, last.lastIndexOf(' '))
  kept[maxLines - 1] = `${last.replace(/[،,.؛:]$/, '')}…`
  return kept
}

/** One line of RTL text in a card's SVG. */
export function text(x: number, y: number, s: string, face: FontFace, size: number, fill: string, anchor: 'start' | 'middle' | 'end' = 'end', opacity = 1) {
  const f = FAMILY[face]
  return `<text x="${x}" y="${y}" font-family="${f.family}" font-weight="${f.weight}" font-size="${size}" fill="${fill}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ''} text-anchor="${anchor}" direction="rtl">${esc(RLM + s + RLM)}</text>`
}

/** An eight-pointed star (shamseh), the site's ornament. */
export function star(cx: number, cy: number, r: number, color: string, opacity: number) {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.62 : r
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`
  }).join(' ')
  return `<g fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="2"><polygon points="${pts}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.42).toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${(r * 1.12).toFixed(1)}"/></g>`
}

export const GOLD = '#e8c873'
export const IVORY = '#f3ead8'
export const TEAL = '#7fd6c6'

/** The card as an SVG document. `photoHref` is a data URI of `card.photo`, already decoded to PNG or JPEG. */
export function cardSvg(card: OgCard, measure: Measure, photoHref?: string): string {
  const accent = card.accent ?? GOLD
  const hasPhoto = Boolean(photoHref)
  const right = OG_W - 80
  const left = hasPhoto ? 520 : 80
  const width = right - left
  const parts: string[] = []

  parts.push(`<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1530"/><stop offset="1" stop-color="#05070f"/></linearGradient>
<linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#05070f" stop-opacity="0"/><stop offset="0.7" stop-color="#070b18" stop-opacity="0.85"/><stop offset="1" stop-color="#0a1024"/></linearGradient>
<radialGradient id="glow" cx="0.85" cy="0.1" r="0.7"><stop offset="0" stop-color="${accent}" stop-opacity="0.16"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
<clipPath id="ph"><rect x="18" y="18" width="${OG_W - 36}" height="${OG_H - 36}" rx="28"/></clipPath>
</defs>`)
  parts.push(`<rect width="${OG_W}" height="${OG_H}" fill="url(#bg)"/>`)
  parts.push(`<rect width="${OG_W}" height="${OG_H}" fill="url(#glow)"/>`)
  if (hasPhoto) {
    parts.push(`<g clip-path="url(#ph)"><image x="0" y="0" width="560" height="${OG_H}" preserveAspectRatio="xMidYMid slice" href="${photoHref}"/><rect x="0" y="0" width="562" height="${OG_H}" fill="url(#fade)"/></g>`)
  } else {
    parts.push(star(250, 315, 170, accent, 0.13), star(250, 315, 92, accent, 0.09))
  }
  parts.push(`<rect x="18" y="18" width="${OG_W - 36}" height="${OG_H - 36}" rx="28" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>`)
  parts.push(`<rect x="30" y="30" width="${OG_W - 60}" height="${OG_H - 60}" rx="20" fill="none" stroke="${accent}" stroke-opacity="0.15" stroke-width="1"/>`)

  let y = 112
  parts.push(text(right, y, card.kicker, 'bold', 28, TEAL))
  y += 30

  if (card.verse) {
    const vSize = 46
    const titleLines = wrap(card.title, width, 1, 'black', 40, measure)
    y += 50
    parts.push(text(right, y, titleLines[0], 'black', 40, GOLD))
    const mid = (left + right) / 2
    const lines = card.verse.map((m) => wrap(m, width, 1, 'nastaliq', vSize, measure)[0])
    y += 120
    parts.push(text(mid, y, lines[0], 'nastaliq', vSize, IVORY, 'middle'))
    y += 112
    parts.push(text(mid, y, lines[1], 'nastaliq', vSize, IVORY, 'middle'))
  } else if (card.quote) {
    parts.push(`<text x="${right}" y="${y + 92}" font-family="Vazirmatn" font-weight="900" font-size="150" fill="${accent}" fill-opacity="0.35" text-anchor="end">”</text>`)
    y += 40
    const qSize = card.quote.text.length > 170 ? 32 : card.quote.text.length > 110 ? 36 : 42
    const lines = wrap(card.quote.text, width - 70, 6, 'bold', qSize, measure)
    for (const l of lines) { y += qSize * 1.75; parts.push(text(right - 70, y, l, 'bold', qSize, IVORY)) }
    y += 64
    parts.push(text(right - 70, y, `— ${card.title}`, 'black', 30, GOLD))
    y += 42
    parts.push(text(right - 70, y, card.quote.cite, 'regular', 22, IVORY, 'end', 0.65))
    if (card.quote.note) parts.push(text(right - 70, y + 32, card.quote.note, 'regular', 19, IVORY, 'end', 0.5))
  } else {
    const tSize = measure(card.title, 'black', 68) > width * 1.6 ? 56 : 68
    const tLines = wrap(card.title, width, 2, 'black', tSize, measure)
    for (const l of tLines) { y += tSize * 1.4; parts.push(text(right, y, l, 'black', tSize, GOLD)) }
    if (card.sub) {
      const sSize = 30
      const room = Math.max(1, Math.min(4, Math.floor((500 - y) / (sSize * 1.85))))
      y += 22
      for (const l of wrap(card.sub, width, room, 'regular', sSize, measure)) { y += sSize * 1.85; parts.push(text(right, y, l, 'regular', sSize, IVORY, 'end', 0.82)) }
    }
  }

  const fy = OG_H - 64
  let cx = right
  for (const chip of card.chips ?? []) {
    const w = measure(chip, 'bold', 24) + 40
    parts.push(`<rect x="${cx - w}" y="${fy - 34}" width="${w}" height="48" rx="24" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.5"/>`)
    parts.push(text(cx - 20, fy - 2, chip, 'bold', 24, GOLD))
    cx -= w + 14
  }
  const brand = 'تاریخ ایران'
  const site = 'iiraan.com'
  parts.push(`<text x="${left}" y="${fy - 1}" font-family="Vazirmatn" font-weight="700" font-size="24" fill="${IVORY}" fill-opacity="0.7" text-anchor="start">${site}</text>`)
  parts.push(text(left + measure(site, 'bold', 24) + 16 + measure(brand, 'black', 30), fy - 1, brand, 'black', 30, GOLD))

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_W}" height="${OG_H}" viewBox="0 0 ${OG_W} ${OG_H}">${parts.join('')}</svg>`
}
