/* Share card for Live Moshaereh («مشاعرهٔ زنده»): match result, players, and best exchanged verses.
 * Pure SVG builder (text measuring injected via Measure, same pattern as duelCard.ts). */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import type { VerseRef } from '../moshaereh/rules'

export type MoshaerehCardSize = 'story' | 'post' | 'square' | 'wide'
export const MOSHAEREH_SIZES: Record<MoshaerehCardSize, { w: number; h: number }> = {
  story: { w: 1080, h: 1920 },
  post: { w: 1080, h: 1350 },
  square: { w: 1080, h: 1080 },
  wide: { w: 1200, h: 630 },
}
export const isMoshaerehSize = (s: string): s is MoshaerehCardSize => s in MOSHAEREH_SIZES

export interface MoshaerehCardData {
  players: [string, string]
  scores: [number, number]
  winner: 0 | 1 | null
  verses: VerseRef[]
}

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const LAPIS = '#0c162b'

/** Decorative Persian quill & star emblem */
function emblem(cx: number, cy: number, r: number): string {
  return `<g transform="translate(${f(cx)} ${f(cy)})">
    <circle r="${f(r)}" fill="${GOLD}" fill-opacity="0.12" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="2.5"/>
    <circle r="${f(r * 0.72)}" fill="none" stroke="${TEAL}" stroke-opacity="0.55" stroke-width="1.8" stroke-dasharray="6 6"/>
    ${star(0, 0, r * 0.45, GOLD, 0.92)}
  </g>`
}

export function moshaerehCardSvg(data: MoshaerehCardData, size: MoshaerehCardSize, measure: Measure): string {
  const { w: W, h: H } = MOSHAEREH_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.6 : size === 'story' ? 1.15 : size === 'post' ? 0.96 : 0.82
  const z = (n: number) => n * k
  const cx = W / 2
  const width = W - 2 * z(wide ? 120 : 90)
  const fit = (s: string, face: 'bold' | 'black', sz: number, w: number) => {
    let x = sz
    while (x > sz * 0.48 && measure(s, face, x) > w) x -= 2
    return x
  }

  const shown = data.verses.slice(0, wide ? 1 : size === 'story' ? 3 : 2)
  const headline = data.winner === null
    ? 'مشاعره برابر شد'
    : data.players[data.winner] + ' برندهٔ مشاعره شد'
  const sub = `${data.players[0]} (${fa(data.scores[0])} بیت)  ·  ${data.players[1]} (${fa(data.scores[1])} بیت)`

  const parts: string[] = [
    `<defs><radialGradient id="m-glow" cx="50%" cy="28%" r="78%"><stop offset="0" stop-color="#1e3058"/><stop offset="0.55" stop-color="#111c36"/><stop offset="1" stop-color="${LAPIS}"/></radialGradient></defs>`,
    `<rect width="${W}" height="${H}" fill="url(#m-glow)"/>`,
    `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" rx="28" fill="none" stroke="${GOLD}" stroke-opacity="0.38" stroke-width="2"/>`,
  ]
  for (const [sx, sy] of [[68, 68], [W - 68, 68], [68, H - 68], [W - 68, H - 68]]) parts.push(star(sx, sy, z(20), GOLD, 0.42))

  let y = z(wide ? 75 : 130)
  if (!wide) {
    parts.push(emblem(cx, y + z(46), z(56)))
    y += z(148)
  }
  parts.push(text(cx, y, 'مشاعرهٔ زنده · تاریخ ایران', 'bold', z(40), TEAL, 'middle'))
  y += z(78)
  parts.push(text(cx, y, headline, 'black', fit(headline, 'black', z(68), width), IVORY, 'middle'))
  y += z(56)
  parts.push(text(cx, y, sub, 'bold', fit(sub, 'bold', z(34), width), GOLD, 'middle', 0.92))
  y += z(56)

  const cardH = z(wide ? 185 : 210)
  for (const v of shown) {
    parts.push(`<rect x="${f(cx - width / 2)}" y="${f(y)}" width="${f(width)}" height="${f(cardH - z(16))}" rx="${f(z(22))}" fill="${IVORY}" fill-opacity="0.06" stroke="${GOLD}" stroke-opacity="0.28" stroke-width="2"/>`)
    parts.push(text(cx, y + z(62), v.a, 'bold', fit(v.a, 'bold', z(36), width - z(56)), IVORY, 'middle'))
    parts.push(text(cx, y + z(118), v.b, 'bold', fit(v.b, 'bold', z(36), width - z(56)), IVORY, 'middle', 0.92))
    parts.push(text(cx, y + z(162), `${v.poet} · ${v.source}`, 'bold', z(24), GOLD, 'middle', 0.8))
    y += cardH
  }

  parts.push(text(cx, H - z(wide ? 42 : 68), 'iiraan.com/games/moshaereh', 'bold', z(34), IVORY, 'middle', 0.78))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
