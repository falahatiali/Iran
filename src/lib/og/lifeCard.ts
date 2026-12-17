/* A life line as an image: the birth year, how many sourced entries the site holds for those years, and a few of
 * them on a line by age. Words only; every line is an entry of the site. Four sizes. Pure: text measuring is
 * injected (as in card.ts). */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { ageLabel, bornLabel, LIFE_SIZES, type LifeLine, type LifeSize } from '../life/model'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'

/** cut a line to a width, on a word, with an ellipsis */
function clip(s: string, face: 'bold' | 'regular', size: number, width: number, measure: Measure): string {
  if (measure(s, face, size) <= width) return s
  const words = s.split(' ')
  while (words.length > 1 && measure(`${words.join(' ')}…`, face, size) > width) words.pop()
  return `${words.join(' ')}…`
}

export function lifeCardSvg(l: LifeLine, size: LifeSize, measure: Measure): string {
  const { w: W, h: H } = LIFE_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.6 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.84
  const z = (n: number) => n * k
  const items = l.highlights.slice(0, wide ? 3 : 4)
  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#1c2f5e"/><stop offset="0.6" stop-color="#101a36"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  const side = z(wide ? 130 : 110)
  const right = W - side
  const width = W - 2 * side
  const rowH = z(wide ? 128 : 150)
  const head = z(56) * 1.7 + z(100) * 1.35 + z(40) * 2.2
  const block = head + items.length * rowH
  const foot = z(wide ? 80 : 130)
  let y = Math.max(z(60), (H - foot - block) / 2) + z(56)

  parts.push(text(W / 2, y, 'زندگی من کنار تاریخ ایران', 'bold', z(56), TEAL, 'middle'))
  y += z(56) * 0.7 + z(100)
  parts.push(text(W / 2, y, bornLabel(l), 'black', z(100), IVORY, 'middle'))
  y += z(100) * 0.35 + z(40) * 1.3
  parts.push(text(W / 2, y, `${fa(l.total)} رویداد منبع‌دار در ${fa(l.age + 1)} سال`, 'bold', z(40), GOLD, 'middle'))
  y += z(40) * 0.9

  // the line runs down the right side; each entry hangs from a dot on it
  const lineX = right - z(14)
  if (items.length) parts.push(`<line x1="${f(lineX)}" y1="${f(y + rowH * 0.25)}" x2="${f(lineX)}" y2="${f(y + rowH * (items.length - 0.45))}" stroke="${GOLD}" stroke-opacity="0.45" stroke-width="${f(z(4))}"/>`)
  items.forEach((h, i) => {
    const top = y + i * rowH
    parts.push(`<circle cx="${f(lineX)}" cy="${f(top + rowH * 0.3)}" r="${f(z(13))}" fill="${GOLD}"/>`)
    const tx = lineX - z(40)
    parts.push(text(tx, top + rowH * 0.38, `${ageLabel(h.age)} · ${fa(h.jalali)}`, 'bold', z(wide ? 30 : 34), GOLD, 'end'))
    const size2 = z(wide ? 38 : 44)
    parts.push(text(tx, top + rowH * 0.38 + size2 * 1.45, clip(h.title, 'bold', size2, width - z(54), measure), 'bold', size2, IVORY, 'end'))
  })
  parts.push(text(W / 2, H - z(wide ? 44 : 62), 'iiraan.com/life', 'bold', z(wide ? 40 : 38), IVORY, 'middle', 0.75))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
