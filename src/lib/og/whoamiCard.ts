/* The result of «تو کدام چهرهٔ تاریخی؟» as an image: the figure's name, the one line of its page, how near, and the
 * traits the reader shares with it. Words and drawn shapes only: no portrait, so no licence to check and no invented
 * face. Four sizes. Pure: text measuring is injected (as in card.ts). */
import { star, text, wrap, GOLD, IVORY, TEAL, type Measure } from './card'
import { KIND_LABEL, TRAIT_LABEL } from '../../data/whoami/figures'
import { WHO_SIZES, type Result, type WhoSize } from '../whoami/model'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'

export function whoamiCardSvg(r: Result, name: string | null, size: WhoSize, measure: Measure): string {
  const { w: W, h: H } = WHO_SIZES[size]
  const fig = r.best.figure
  const wide = size === 'wide'
  const k = wide ? 0.62 : size === 'story' ? 1.24 : size === 'post' ? 1 : 0.84
  const pad = wide ? 90 : 100
  const width = W - 2 * pad
  const cx = W / 2
  const z = (n: number) => n * k

  const kicker = 'تو کدام چهرهٔ تاریخ ایرانی؟'
  const lead = name ? `${name} به` : 'من به'
  const tail = name ? 'نزدیک‌تر است' : 'نزدیک‌ترم'
  let nameSize = z(150)
  while (nameSize > z(70) && measure(fig.name, 'black', nameSize) > width) nameSize -= 4
  const lineSize = z(40)
  const line = wrap(fig.line, width * 0.94, wide ? 2 : 4, 'regular', lineSize, measure)
  const badge = `${KIND_LABEL[fig.kind]}  ·  ${fa(r.best.percent)}٪ نزدیکی`
  // what the reader and the figure share
  const traits = r.best.reasons.map((x) => TRAIT_LABEL[x.trait])
  const chipSize = z(34)

  const h = {
    kicker: z(44) * 2.2,
    lead: z(56) * 1.5,
    name: nameSize * 1.25,
    tail: z(56) * 1.9,
    badge: z(34) * 3,
    line: line.length * lineSize * 1.75 + z(30),
    chips: wide ? 0 : chipSize * 3.4,
  }
  const block = Object.values(h).reduce((a, b) => a + b, 0)
  const footRoom = z(wide ? 110 : 190)
  let y = Math.max(z(70), (H - footRoom - block) / 2)

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#1a2f57"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  // the site's shamseh, large and faint behind the name, and small in the corners
  parts.push(star(cx, y + h.kicker + h.lead + h.name * 0.45, Math.min(W, H) * (wide ? 0.42 : 0.4), GOLD, 0.07))
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  y += z(44)
  parts.push(text(cx, y, kicker, 'bold', z(44), TEAL, 'middle'))
  y += h.kicker - z(44) + z(56)
  parts.push(text(cx, y, lead, 'bold', z(56), IVORY, 'middle'))
  y += h.lead - z(56) + nameSize
  parts.push(text(cx, y, fig.name, 'black', nameSize, GOLD, 'middle'))
  y += h.name - nameSize + z(56) * 1.15
  parts.push(text(cx, y, tail, 'bold', z(56), IVORY, 'middle'))
  y += z(56) * 0.75 + z(34) * 1.7
  const bw = measure(badge, 'bold', z(34)) + z(70), bh = z(34) * 2
  parts.push(`<rect x="${f(cx - bw / 2)}" y="${f(y - bh * 0.68)}" width="${f(bw)}" height="${f(bh)}" rx="${f(bh / 2)}" fill="${GOLD}" fill-opacity="0.14" stroke="${GOLD}" stroke-opacity="0.7" stroke-width="2"/>`)
  parts.push(text(cx, y, badge, 'bold', z(34), GOLD, 'middle'))
  y += z(34) * 1.3 + z(30) + lineSize
  line.forEach((l, i) => parts.push(text(cx, y + i * lineSize * 1.75, l, 'regular', lineSize, IVORY, 'middle', 0.9)))
  y += line.length * lineSize * 1.75

  if (!wide && traits.length) {
    y += chipSize * 1.2
    const gap = chipSize * 0.6
    const widths = traits.map((t) => measure(t, 'bold', chipSize) + chipSize * 1.6)
    let total = widths.reduce((a, b) => a + b, 0) + gap * (traits.length - 1)
    let shown = traits
    if (total > width) { shown = traits.slice(0, 2); total = widths[0] + widths[1] + gap }
    let right = cx + total / 2
    shown.forEach((t, i) => {
      const cw = widths[i], ch = chipSize * 2
      parts.push(`<rect x="${f(right - cw)}" y="${f(y - ch * 0.68)}" width="${f(cw)}" height="${f(ch)}" rx="${f(ch / 2)}" fill="${TEAL}" fill-opacity="0.12" stroke="${TEAL}" stroke-opacity="0.6" stroke-width="2"/>`)
      parts.push(text(right - cw / 2, y, t, 'bold', chipSize, TEAL, 'middle'))
      right -= cw + gap
    })
  }

  parts.push(text(cx, H - z(wide ? 62 : 110), 'تو کدام چهره‌ای؟  iiraan.com/whoami', 'bold', z(wide ? 44 : 46), GOLD, 'middle'))
  if (!wide) parts.push(text(cx, H - z(58), 'یک سرگرمی است، نه داوری تاریخ. هر نکته از صفحهٔ همان چهره در سایت آمده است.', 'regular', z(22), IVORY, 'middle', 0.5))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
