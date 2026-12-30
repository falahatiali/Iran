/* «چهار گوشهٔ من» as an image: the province map with the four towns pinned and four threads drawn into one knot,
 * the lines the data supports, and the towns listed by their roles. Four sizes. Pure: text measuring is injected
 * (as in card.ts). The picture itself comes from lib/corners/geometry.ts, the same one the page draws. */
import { text, GOLD, IVORY, TEAL, type FontFace, type Measure } from './card'
import { credit, EDGE, LAND, NIGHT } from './seenCard'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { getProvince, provinces } from '../../data/provinces'
import { sceneOf, starPoints } from '../corners/geometry'
import { CORNERS_SIZES, HEADING, kicker, NOT_PROOF, rolesText, summarize, summaryLines, type Corner, type CornersSize } from '../corners/model'

const f = (n: number) => n.toFixed(1)
const LIT = '#2fa898'

/** the map with its threads, fitted into a box and centred in it */
function map(corners: readonly Corner[], x: number, y: number, w: number, h: number): string {
  const scene = sceneOf(corners)
  const s = Math.min(w / PROVINCE_MAP.width, h / PROVINCE_MAP.height)
  const dx = x + (w - PROVINCE_MAP.width * s) / 2, dy = y + (h - PROVINCE_MAP.height * s) / 2
  const lit = new Set(scene.pins.map((p) => p.province))
  const shapes = provinces.map((p) => `<path d="${PROVINCE_SHAPES[p.slug].d}" fill="${lit.has(p.slug) ? LIT : LAND}" fill-opacity="${lit.has(p.slug) ? 0.9 : 0.85}"/>`).join('')
  const threads = scene.threads.map((d) => `<path d="${d}" fill="none" stroke="${GOLD}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="9 5"/>`).join('')
  const [kx, ky] = scene.knot
  const knot = `<polygon points="${starPoints(kx, ky, 26)}" fill="${GOLD}" stroke="${NIGHT}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${f(kx)}" cy="${f(ky)}" r="7" fill="${NIGHT}"/>`
  const pins = scene.pins.map((p) => {
    const dot = `<circle cx="${f(p.true[0])}" cy="${f(p.true[1])}" r="3.6" fill="${NIGHT}" stroke="${GOLD}" stroke-width="1.6"/>`
    return `${dot}<circle cx="${f(p.at[0])}" cy="${f(p.at[1])}" r="15" fill="${IVORY}" stroke="${NIGHT}" stroke-width="3"/>${text(p.at[0], p.at[1] + 6.5, p.label, 'black', p.label.length > 1 ? 14 : 19, NIGHT, 'middle')}`
  }).join('')
  return `<g transform="translate(${f(dx)} ${f(dy)}) scale(${s.toFixed(4)})"><g stroke="${EDGE}" stroke-width="${f(1.6 / s)}" stroke-linejoin="round" filter="url(#lift)">${shapes}</g>${threads}${knot}${pins}</g>`
}

/** a badge with the slot numbers and the line «پدرِ پدر: اصفهان، استان اصفهان», right to left from `right` */
function row(c: Corner, badge: string, right: number, y: number, size: number, width: number, measure: Measure): string {
  const province = c.town.province ? getProvince(c.town.province)?.name : undefined
  const line = `${rolesText(c.roles)}: ${c.town.name}${province ? `، ${province}` : ''}`
  const r = size * 0.66
  const avail = width - r * 2 - size * 0.6
  let z = size
  while (z > size * 0.55 && measure(line, 'bold', z) > avail) z -= 2
  return `<circle cx="${f(right - r)}" cy="${f(y - size * 0.3)}" r="${f(r)}" fill="${IVORY}"/>${text(right - r, y - size * 0.3 + size * 0.2, badge, 'black', badge.length > 1 ? size * 0.5 : size * 0.66, NIGHT, 'middle')}${text(right - r * 2 - size * 0.5, y, line, 'bold', z, IVORY, 'end')}`
}

const fit = (measure: Measure, s: string, face: FontFace, sz: number, width: number) => { let z = sz; while (z > sz * 0.5 && measure(s, face, z) > width) z -= 2; return z }

export function cornersCardSvg(corners: readonly Corner[], size: CornersSize, measure: Measure): string {
  const { w: W, h: H } = CORNERS_SIZES[size]
  const sum = summarize(corners.map((c) => c.town))
  const lines = summaryLines(sum)
  const badges = sceneOf(corners).pins.map((p) => p.label)
  const k = kicker(sum)
  const parts: string[] = [`<defs>
<radialGradient id="glow" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#16294a"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient>
<filter id="lift" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>
<rect x="34" y="34" width="${W - 68}" height="${H - 68}" rx="18" fill="none" stroke="${GOLD}" stroke-opacity="0.16" stroke-width="1.5" stroke-dasharray="3 9"/>`]

  if (size === 'wide') {
    const mapW = 520, right = W - 70, col = W - mapW - 130
    parts.push(map(corners, 50, 50, mapW, H - 100))
    parts.push(text(right, 104, k, 'bold', 30, TEAL))
    parts.push(text(right, 176, HEADING, 'black', fit(measure, HEADING, 'black', 54, col), GOLD))
    lines.forEach((l, i) => parts.push(text(right, 236 + i * 40, l, 'regular', fit(measure, l, 'regular', 26, col), IVORY, 'end', 0.88)))
    const top = 236 + Math.max(lines.length, 1) * 40 + 24
    corners.forEach((c, i) => parts.push(row(c, badges[i], right, top + i * 50, 28, col, measure)))
    parts.push(text(right, 536, NOT_PROOF, 'regular', 22, IVORY, 'end', 0.6))
    parts.push(text(right, 580, 'iiraan.com/corners', 'bold', 28, GOLD))
    parts.push(credit(right, 606, 12, 'end'))
  } else {
    const L = size === 'story'
      ? { k: 236, ks: 42, h: 330, hs: 78, mapY: 400, mapH: 780, sum: 1260, ss: 36, st: 56, rows: 1440, rs: 40, rt: 88, note: 1800, ns: 28, foot: 1858, fs: 42, cr: 1892 }
      : size === 'post'
        ? { k: 116, ks: 36, h: 196, hs: 62, mapY: 236, mapH: 520, sum: 830, ss: 32, st: 48, rows: 1000, rs: 34, rt: 68, note: 1262, ns: 24, foot: 1308, fs: 34, cr: 1330 }
        : { k: 92, ks: 30, h: 160, hs: 52, mapY: 190, mapH: 420, sum: 660, ss: 28, st: 42, rows: 790, rs: 30, rt: 54, note: 982, ns: 22, foot: 1020, fs: 30, cr: 1046 }
    const cx = W / 2, right = W - 110, width = W - 220
    parts.push(text(cx, L.k, k, 'bold', L.ks, TEAL, 'middle'))
    parts.push(text(cx, L.h, HEADING, 'black', fit(measure, HEADING, 'black', L.hs, width), GOLD, 'middle'))
    parts.push(map(corners, 60, L.mapY, W - 120, L.mapH))
    lines.forEach((l, i) => parts.push(text(cx, L.sum + i * L.st, l, 'regular', fit(measure, l, 'regular', L.ss, width), IVORY, 'middle', 0.9)))
    corners.forEach((c, i) => parts.push(row(c, badges[i], right, L.rows + i * L.rt, L.rs, width, measure)))
    parts.push(text(cx, L.note, NOT_PROOF, 'regular', L.ns, IVORY, 'middle', 0.6))
    parts.push(text(cx, L.foot, 'iiraan.com/corners', 'bold', L.fs, GOLD, 'middle'))
    parts.push(credit(cx, L.cr, size === 'story' ? 20 : 14, 'middle'))
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
