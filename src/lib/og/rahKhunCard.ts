/* A result of «راه خون» as an image: the two names, one bead for every tie the reader walked, and the dare. It
 * never shows the road itself. Four sizes. Pure: text measuring is injected (as in card.ts). */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { personById } from '../../data/shahnameh/dossier/people'
import { RAH_SIZES, type Puzzle, type RahSize } from '../shahnameh/rahKhun'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const BLOOD = '#c42a32'

/** `steps` 0: the card of the puzzle itself, before anyone's result. */
export function rahKhunCardSvg(r: Puzzle & { steps: number }, size: RahSize, measure: Measure): string {
  const { w: W, h: H } = RAH_SIZES[size]
  const k = size === 'wide' ? 0.52 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.84
  const z = (n: number) => n * k
  const cx = W / 2
  const width = W - 2 * z(120)
  const fit = (s: string, sz: number) => { let x = sz; while (x > sz * 0.5 && measure(s, 'black', x) > width) x -= 2; return x }
  const from = personById[r.from].name
  const to = personById[r.to].name
  const played = r.steps > 0
  const score = played ? `${fa(r.steps)} پیوند` : `${fa(r.par)} پیوند یا بیشتر`
  const dare = !played ? 'با چند پیوند خویشاوندی می‌رسی؟' : r.steps === r.par ? 'کوتاه‌ترین راه را پیدا کردم. تو چطور؟' : `کوتاه‌ترین راه ${fa(r.par)} پیوند است. تو پیدایش می‌کنی؟`

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#4a1a1f"/><stop offset="0.6" stop-color="#1a0b10"/><stop offset="1" stop-color="#070d1f"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.4" stroke-width="2"/>
<rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="18" fill="none" stroke="${GOLD}" stroke-opacity="0.18" stroke-width="1.5"/>`]
  for (const [sx, sy] of [[74, 74], [W - 74, 74], [74, H - 74], [W - 74, H - 74]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  // the column, centred above the foot
  const block = z(110 + 70 + 150 + 150 + 150 + 170 + 90)
  let y = Math.max(z(40), (H - z(110) - block) / 2) + z(100)
  parts.push(text(cx, y, 'راه خون', 'black', z(104), IVORY, 'middle'))
  y += z(70)
  parts.push(text(cx, y, 'بازی خویشاوندی شاهنامه', 'bold', z(40), TEAL, 'middle'))
  y += z(150)
  parts.push(text(cx, y, from, 'black', fit(from, z(100)), GOLD, 'middle'))
  // the thread of beads: one per tie walked (or per tie of the shortest road)
  const n = Math.min(played ? r.steps : r.par, 20)
  const gap = Math.min(z(64), width / Math.max(n, 1))
  const by = y + z(75)
  parts.push(`<line x1="${f(cx - (gap * (n - 1)) / 2 - z(30))}" y1="${f(by)}" x2="${f(cx + (gap * (n - 1)) / 2 + z(30))}" y2="${f(by)}" stroke="${BLOOD}" stroke-width="${f(z(4))}" stroke-linecap="round"/>`)
  for (let i = 0; i < n; i += 1) {
    const bx = cx + (gap * (n - 1)) / 2 - i * gap
    parts.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="${f(Math.min(z(18), gap * 0.36))}" fill="${played && i >= r.par ? IVORY : BLOOD}" stroke="${GOLD}" stroke-width="${f(z(3))}"/>`)
  }
  y += z(150) + z(50)
  parts.push(text(cx, y, to, 'black', fit(to, z(100)), GOLD, 'middle'))
  y += z(150)
  parts.push(text(cx, y, score, 'black', fit(score, z(96)), IVORY, 'middle'))
  y += z(90)
  parts.push(text(cx, y, dare, 'bold', fit(dare, z(46)), GOLD, 'middle'))
  parts.push(text(cx, H - z(64), 'iiraan.com/shahnameh/rah-khun', 'bold', z(36), IVORY, 'middle', 0.75))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
