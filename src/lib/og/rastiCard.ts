/* A correction card for «راستش را بگو»: the sentence as it circulates, who it is given to, the verdict, the one
 * line that says why, and the address. Words only. Four sizes. Pure: text measuring is injected (as in card.ts). */
import { star, text, wrap, GOLD, IVORY, TEAL, type Measure } from './card'
import { RASTI_SIZES, verdictLabel, type RastiSize } from '../rasti/model'
import type { Entry } from '../../data/rasti/entries'

const NIGHT = '#0b1424'
const COLOR: Record<Entry['verdict'], string> = { documented: '#7fe3a8', distorted: '#f0b35c', misattributed: '#f08a7c', insufficient: '#c9d3e8' }

export function rastiCardSvg(e: Entry, size: RastiSize, measure: Measure): string {
  const { w: W, h: H } = RASTI_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.62 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.84
  const z = (n: number) => n * k
  const side = z(wide ? 120 : 100)
  const right = W - side, width = W - 2 * side
  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#1c2f5e"/><stop offset="0.6" stop-color="#101a36"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  const sentence = wrap(`«${e.circulates[0]}»`, width, wide ? 2 : 4, 'bold', z(54), measure)
  const why = wrap(e.summary, width, wide ? 2 : 4, 'regular', z(38), measure)
  const sH = z(54) * 1.7, wH = z(38) * 1.8
  const block = z(46) * 1.6 + sentence.length * sH + z(44) * 1.5 + z(110) * 1.3 + why.length * wH
  let y = Math.max(z(70), (H - z(wide ? 70 : 110) - block) / 2) + z(46)

  parts.push(text(W / 2, y, 'راستش را بگو', 'bold', z(46), TEAL, 'middle'))
  y += z(46) * 0.6 + sH * 0.75
  for (const l of sentence) { parts.push(text(right, y, l, 'bold', z(54), IVORY, 'end')); y += sH }
  y += z(44) * 0.5
  parts.push(text(right, y, `نسبت‌داده‌شده به ${e.person}`, 'regular', z(44), GOLD, 'end'))
  y += z(110) * 1.05
  parts.push(text(W / 2, y, verdictLabel(e), 'black', z(110), COLOR[e.verdict], 'middle'))
  y += z(38) * 1.4
  for (const l of why) { parts.push(text(right, y, l, 'regular', z(38), IVORY, 'end', 0.85)); y += wH }
  parts.push(text(W / 2, H - z(wide ? 36 : 60), `iiraan.com/rasti/${e.id}`, 'bold', z(wide ? 36 : 36), IVORY, 'middle', 0.75))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
