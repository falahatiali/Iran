/* A year's report as an image: whose year it is, the reader's name for the year, and the numbers in tiles. Words
 * and drawn shapes only. Four sizes. Pure: text measuring is injected (as in card.ts). */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { factsOf, monthName, titleOf, yearHeadline, YEAR_SIZES, type YearNumbers, type YearSize } from '../yearReport/model'

const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'

export function yearCardSvg(n: YearNumbers, name: string | null, size: YearSize, measure: Measure): string {
  const { w: W, h: H } = YEAR_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.58 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.82
  const z = (v: number) => v * k
  const cx = W / 2
  const side = z(wide ? 120 : 90)
  const width = W - 2 * side
  const facts = factsOf(n).slice(0, wide ? 3 : 6)
  const title = titleOf(n)
  const cols = wide ? 3 : 2
  const rows = Math.ceil(facts.length / cols)
  const gap = z(24)
  const tileW = (width - gap * (cols - 1)) / cols
  const tileH = z(wide ? 170 : 210)
  const fit = (s: string, sz: number, w: number) => { let x = sz; while (x > sz * 0.5 && measure(s, 'black', x) > w) x -= 2; return x }

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="26%" r="85%"><stop offset="0" stop-color="#16424a"/><stop offset="0.55" stop-color="#121c3c"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  const month = n.month ? `پرکارترین ماه: ${monthName(n.month)}` : 'سال تازه، راه تازه'
  // what the column adds up to, so it can be centred above the foot
  const block = z(44) * 1.7 + z(92) * 1.45 + z(84) * 1.5 + z(40) * 1.9 + rows * tileH + Math.max(0, rows - 1) * gap + z(44) * 2
  let y = Math.max(z(44), (H - z(wide ? 70 : 130) - block) / 2) + z(44)
  parts.push(text(cx, y, 'تاریخ ایران', 'bold', z(44), TEAL, 'middle'))
  y += z(44) * 0.7 + z(92)
  const head = yearHeadline(n, name)
  parts.push(text(cx, y, head, 'black', fit(head, z(92), width), IVORY, 'middle'))
  y += z(92) * 0.45 + z(84)
  parts.push(text(cx, y, `«${title.name}»`, 'black', z(84), GOLD, 'middle'))
  y += z(84) * 0.5 + z(40)
  parts.push(text(cx, y, title.line, 'bold', z(40), IVORY, 'middle', 0.8))
  y += z(40) * 0.9

  facts.forEach((fact, i) => {
    const col = i % cols, row = Math.floor(i / cols)
    // right to left: the first tile is the rightmost
    const alone = facts.length - row * cols
    // a last row that is not full sits in the middle
    const x = W - side - tileW - col * (tileW + gap) - (alone < cols ? ((cols - alone) * (tileW + gap)) / 2 : 0)
    const top = y + row * (tileH + gap)
    parts.push(`<rect x="${f(x)}" y="${f(top)}" width="${f(tileW)}" height="${f(tileH)}" rx="${f(z(30))}" fill="${IVORY}" fill-opacity="0.06" stroke="${GOLD}" stroke-opacity="0.3" stroke-width="2"/>`)
    parts.push(text(x + tileW / 2, top + tileH * 0.5, fact.value, 'black', z(wide ? 80 : 96), GOLD, 'middle'))
    parts.push(text(x + tileW / 2, top + tileH * 0.82, fact.label, 'bold', fit(fact.label, z(wide ? 34 : 38), tileW - z(30)), IVORY, 'middle', 0.85))
  })
  y += rows * tileH + Math.max(0, rows - 1) * gap + z(44) * 1.5
  parts.push(text(cx, y, month, 'bold', z(44), TEAL, 'middle'))
  parts.push(text(cx, H - z(wide ? 40 : 62), 'iiraan.com/year', 'bold', z(wide ? 40 : 38), IVORY, 'middle', 0.75))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
