/* A day of «کجای ایران؟» as an image: the outline of the day's province, the reader's squares, and the dare. It
 * never names the province. Four sizes. Pure: text measuring is injected (as in card.ts). The outline is
 * data/provinces/map.ts (geoBoundaries on OpenStreetMap data, ODbL), and the card says so in its foot. */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { PROVINCE_SHAPES } from '../../data/provinces/map'
import { codeWon, scoreLabel, whereAnswer, whereDateLabel, WHERE_SIZES, WHERE_TRIES, type Tone, type WhereSize } from '../where/model'
import type { YMD } from '../daily/calendar'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'
export const TONE_COLOR: Record<Tone, string> = { g: '#3fbf7f', y: '#e8c84a', o: '#e8913a', r: '#d9534f' }
const CREDIT = 'Province borders: geoBoundaries, &#169; OpenStreetMap contributors (ODbL)'

/** the outline, fitted into a square of side s centred at (cx, cy) */
function outline(slug: string, cx: number, cy: number, s: number): string {
  const [x, y, w, h] = PROVINCE_SHAPES[slug].box
  const k = s / Math.max(w, h)
  return `<g transform="translate(${f(cx - (x + w / 2) * k)} ${f(cy - (y + h / 2) * k)}) scale(${k.toFixed(4)})"><path d="${PROVINCE_SHAPES[slug].d}" fill="${GOLD}" fill-opacity="0.92" stroke="#fff1c2" stroke-width="${f(2.5 / k)}" stroke-linejoin="round"/></g>`
}

function squares(tones: readonly Tone[], cx: number, y: number, side: number): string {
  const gap = side * 0.18
  const total = WHERE_TRIES * side + (WHERE_TRIES - 1) * gap
  // right to left: the first guess is the rightmost square, as a Persian line reads
  return Array.from({ length: WHERE_TRIES }, (_, i) => {
    const x = cx + total / 2 - side - i * (side + gap)
    const t = tones[i]
    return `<rect x="${f(x)}" y="${f(y)}" width="${f(side)}" height="${f(side)}" rx="${f(side * 0.2)}" ${t ? `fill="${TONE_COLOR[t]}"` : `fill="${IVORY}" fill-opacity="0.07" stroke="${IVORY}" stroke-opacity="0.25" stroke-width="2"`}/>`
  }).join('')
}

/** `tones` empty: the card of the day's puzzle itself, before anyone's result. */
export function whereCardSvg(day: { n: number; ymd: YMD }, tones: readonly Tone[], size: WhereSize, measure: Measure): string {
  const { w: W, h: H } = WHERE_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.62 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.86
  const z = (n: number) => n * k
  const code = tones.join('')
  const slug = whereAnswer(day.n)
  const title = 'کجای ایران؟'
  // the number goes last: digits on both sides of the dot would be reordered
  const sub = `${whereDateLabel(day.ymd)} · شمارهٔ ${fa(day.n)}`
  // (the cross of scoreLabel is not in the card's font)
  const score = !tones.length ? `${fa(WHERE_TRIES)} حدس` : codeWon(code) ? scoreLabel(code) : 'پیدا نشد'
  const dare = !tones.length ? 'این کدام استان است؟' : codeWon(code) ? 'من پیدا کردم. تو چند حدس می‌خواهی؟' : 'من نتوانستم. تو می‌توانی؟'
  const fit = (s: string, sz: number, w: number) => { let x = sz; while (x > sz * 0.5 && measure(s, 'black', x) > w) x -= 2; return x }

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#163a4a"/><stop offset="0.6" stop-color="#101a36"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  if (wide) {
    // outline on the left, words on the right
    const s = H * 0.56
    parts.push(outline(slug, W * 0.27, H * 0.47, s))
    const cx = W * 0.7, width = W * 0.48
    parts.push(text(cx, H * 0.22, title, 'black', z(104), IVORY, 'middle'))
    parts.push(text(cx, H * 0.33, sub, 'bold', z(44), TEAL, 'middle'))
    parts.push(text(cx, H * 0.53, score, 'black', z(130), GOLD, 'middle'))
    parts.push(squares(tones, cx, H * 0.6, z(92)))
    parts.push(text(cx, H * 0.84, dare, 'black', fit(dare, z(52), width), GOLD, 'middle'))
    parts.push(text(cx, H - z(56), 'iiraan.com/where', 'bold', z(40), IVORY, 'middle', 0.75))
    parts.push(`<text x="${f(W * 0.27)}" y="${H - z(56)}" font-family="Vazirmatn" font-weight="400" font-size="${f(z(22))}" fill="${IVORY}" fill-opacity="0.45" text-anchor="middle" direction="ltr">${CREDIT}</text>`)
  } else {
    const cx = W / 2, width = W - 2 * z(110)
    const art = Math.min(W * 0.62, H * (size === 'story' ? 0.36 : size === 'post' ? 0.28 : 0.24))
    // what the column below adds up to, so it can be centred above the foot
    const block = art + z(693)
    let y = Math.max(z(36), (H - z(150) - block) / 2)
    y += z(110)
    parts.push(text(cx, y, title, 'black', z(110), IVORY, 'middle'))
    y += z(110) * 0.3 + z(44) * 1.3
    parts.push(text(cx, y, sub, 'bold', z(44), TEAL, 'middle'))
    y += z(44) * 0.7 + z(30)
    parts.push(outline(slug, cx, y + art / 2, art))
    y += art + z(30) + z(140)
    parts.push(text(cx, y, score, 'black', z(140), GOLD, 'middle'))
    y += z(140) * 0.2 + z(20)
    parts.push(squares(tones, cx, y, z(120)))
    y += z(120) + z(40) + z(54)
    parts.push(text(cx, y, dare, 'black', fit(dare, z(54), width), GOLD, 'middle'))
    parts.push(text(cx, H - z(96), 'iiraan.com/where', 'bold', z(40), IVORY, 'middle', 0.75))
    parts.push(`<text x="${cx}" y="${H - z(50)}" font-family="Vazirmatn" font-weight="400" font-size="${f(z(22))}" fill="${IVORY}" fill-opacity="0.45" text-anchor="middle" direction="ltr">${CREDIT}</text>`)
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
