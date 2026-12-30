/* «ایرانی که دیده‌ام» as an image: the reader's own map of Iran, the provinces they have been to in turquoise and the
 * ones they have lived in in gold, with the share of the country beside it. Four sizes. Pure: text measuring is
 * injected (as in card.ts). The province outlines are data/provinces/map.ts (geoBoundaries on OpenStreetMap data,
 * ODbL), and the card says so in its foot. */
import { text, GOLD, IVORY, TEAL, type Measure } from './card'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { PROVINCE_ORDER, SEEN_SIZES, statsOf, type Seen, type SeenSize } from '../seen/model'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)

export const NIGHT = '#0b1424'
export const LAND = '#24385c'
export const EDGE = '#0b1424'
export const SEEN_COLORS = { 0: LAND, 1: '#2fa898', 2: GOLD } as const
const CREDIT = 'Province borders: geoBoundaries, © OpenStreetMap contributors (ODbL)'
/** the credit is English, so it is written left to right */
export const credit = (x: number, y: number, size: number, anchor: 'middle' | 'end') =>
  `<text x="${x}" y="${y}" font-family="Vazirmatn" font-weight="400" font-size="${size}" fill="${IVORY}" fill-opacity="0.45" text-anchor="${anchor}" direction="ltr">${CREDIT.replace('©', '&#169;')}</text>`

/** the map, fitted into a box and centred in it */
function map(seen: Seen, x: number, y: number, w: number, h: number): string {
  const s = Math.min(w / PROVINCE_MAP.width, h / PROVINCE_MAP.height)
  const dx = x + (w - PROVINCE_MAP.width * s) / 2, dy = y + (h - PROVINCE_MAP.height * s) / 2
  const shapes = PROVINCE_ORDER.map((slug) => {
    const m = seen.provinces[slug] ?? 0
    return `<path d="${PROVINCE_SHAPES[slug].d}" fill="${SEEN_COLORS[m]}"${m ? '' : ' fill-opacity="0.9"'}/>`
  }).join('')
  return `<g transform="translate(${f(dx)} ${f(dy)}) scale(${s.toFixed(4)})" stroke="${EDGE}" stroke-width="${f(1.6 / s)}" stroke-linejoin="round" filter="url(#lift)">${shapes}</g>`
}

function legend(cx: number, y: number, size: number, measure: Measure, anchor: 'middle' | 'end' = 'middle'): string {
  const items: [string, string][] = [[SEEN_COLORS[1], 'رفته‌ام'], [SEEN_COLORS[2], 'زندگی کرده‌ام']]
  const gap = size * 1.5, dot = size * 0.42
  const widths = items.map(([, t]) => measure(t, 'regular', size) + dot * 2 + size * 0.5)
  const total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1)
  // right to left: the first item starts at the right edge
  let right = anchor === 'middle' ? cx + total / 2 : cx
  return items.map(([color, t], i) => {
    const out = `<circle cx="${f(right - dot)}" cy="${f(y - size * 0.32)}" r="${f(dot)}" fill="${color}"/>${text(right - dot * 2 - size * 0.5, y, t, 'regular', size, IVORY, 'end', 0.82)}`
    right -= widths[i] + gap
    return out
  }).join('')
}

export function seenCardSvg(seen: Seen, name: string | null, size: SeenSize, measure: Measure): string {
  const { w: W, h: H } = SEEN_SIZES[size]
  const st = statsOf(seen)
  const pct = `${fa(st.percent)}٪`
  const who = name ? 'از ایران را دیده است' : 'از ایران را دیده‌ام'
  const kicker = name ? `ایرانی که ${name} دیده است` : 'ایرانی که من دیده‌ام'
  const facts = [`${fa(st.count)} از ${fa(st.total)} استان`, `${fa(st.areaPercent)}٪ خاک ایران`]
  if (st.heritage) facts.push(`${fa(st.heritage)} از ${fa(st.heritageTotal)} میراث جهانی`)
  const ask = 'تو چند درصد؟'
  const parts: string[] = [`<defs>
<radialGradient id="glow" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#16294a"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient>
<filter id="lift" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]

  const badge = (cx: number, y: number, sz: number, anchor: 'middle' | 'end') => {
    const tw = measure(st.title, 'bold', sz), padX = sz * 0.9, bw = tw + padX * 2, bh = sz * 2
    const x0 = anchor === 'middle' ? cx - bw / 2 : cx - bw
    return `<rect x="${f(x0)}" y="${f(y - bh * 0.68)}" width="${f(bw)}" height="${f(bh)}" rx="${f(bh / 2)}" fill="${GOLD}" fill-opacity="0.14" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2"/>${text(x0 + bw / 2, y, st.title, 'bold', sz, GOLD, 'middle')}`
  }
  const fit = (s: string, face: 'regular' | 'bold' | 'black', sz: number, width: number) => { let z = sz; while (z > sz * 0.5 && measure(s, face, z) > width) z -= 2; return z }

  if (size === 'wide') {
    // the map on the left, the words on the right
    const mapW = 560, right = W - 70, colW = W - mapW - 110
    parts.push(map(seen, 50, 50, mapW, H - 100))
    parts.push(text(right, 112, kicker, 'bold', fit(kicker, 'bold', 34, colW), TEAL))
    parts.push(text(right, 290, pct, 'black', 190, GOLD))
    parts.push(text(right, 356, who, 'bold', fit(who, 'bold', 40, colW), IVORY))
    parts.push(badge(right, 432, 26, 'end'))
    const factLine = facts.join('  ·  ')
    parts.push(text(right, 502, factLine, 'regular', fit(factLine, 'regular', 26, colW), IVORY, 'end', 0.85))
    parts.push(text(right, 566, `${ask}  iiraan.com/seen`, 'bold', 28, GOLD))
    parts.push(credit(right, 598, 13, 'end'))
  } else {
    const L = size === 'story'
      ? { kicker: 250, kSize: 46, pct: 520, pSize: 300, who: 610, wSize: 58, badge: 712, bSize: 36, mapY: 770, mapH: 690, legend: 1530, lSize: 32, facts: 1620, fSize: 36, ask: 1740, aSize: 46, credit: 1830 }
      : size === 'post'
        ? { kicker: 112, kSize: 40, pct: 320, pSize: 230, who: 396, wSize: 48, badge: 478, bSize: 30, mapY: 520, mapH: 540, legend: 1108, lSize: 27, facts: 1176, fSize: 30, ask: 1256, aSize: 38, credit: 1306 }
        : { kicker: 96, kSize: 34, pct: 262, pSize: 180, who: 322, wSize: 40, badge: 0, bSize: 26, mapY: 350, mapH: 500, legend: 892, lSize: 23, facts: 944, fSize: 26, ask: 1002, aSize: 32, credit: 1044 }
    const cx = W / 2, width = W - 160
    parts.push(text(cx, L.kicker, kicker, 'bold', fit(kicker, 'bold', L.kSize, width), TEAL, 'middle'))
    if (size === 'square') {
      // percent and title side by side to leave the map its room
      const pw = measure(pct, 'black', L.pSize), bw = measure(st.title, 'bold', L.bSize) + L.bSize * 1.8, gap = 36
      const right = cx + (pw + gap + bw) / 2
      parts.push(text(right, L.pct, pct, 'black', L.pSize, GOLD, 'end'))
      parts.push(badge(right - pw - gap, L.pct - L.pSize * 0.28, L.bSize, 'end'))
    } else {
      parts.push(text(cx, L.pct, pct, 'black', L.pSize, GOLD, 'middle'))
      parts.push(badge(cx, L.badge, L.bSize, 'middle'))
    }
    parts.push(text(cx, L.who, who, 'bold', fit(who, 'bold', L.wSize, width), IVORY, 'middle'))
    parts.push(map(seen, 70, L.mapY, W - 140, L.mapH))
    parts.push(legend(cx, L.legend, L.lSize, measure))
    const factLine = facts.join('  ·  ')
    const lines = measure(factLine, 'regular', L.fSize) > width && size === 'story' ? [facts.slice(0, 2).join('  ·  '), ...facts.slice(2)] : [factLine]
    if (lines.length > 1) lines.forEach((l, i) => parts.push(text(cx, L.facts - 26 + i * L.fSize * 1.5, l, 'regular', L.fSize, IVORY, 'middle', 0.88)))
    else parts.push(text(cx, L.facts, factLine, 'regular', fit(factLine, 'regular', L.fSize, width), IVORY, 'middle', 0.88))
    parts.push(text(cx, L.ask, `${ask}  iiraan.com/seen`, 'bold', L.aSize, GOLD, 'middle'))
    parts.push(credit(cx, L.credit, size === 'story' ? 20 : 16, 'middle'))
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
