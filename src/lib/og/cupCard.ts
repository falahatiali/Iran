/* A play in the Friday cup as an image: the week, the player's place and score, the medal of the first three, and
 * the invitation to next Friday. Words and drawn shapes only. Four sizes. Pure: text measuring is injected. */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { CUP_QUESTIONS, CUP_SIZES, cupDateLabel, MEDAL_NAME, medalOf, rowLabel, secondsFa, type CupRow, type CupSize } from '../cup/model'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'
const METAL = { gold: '#f2d68b', silver: '#d5dbe6', bronze: '#d79a66', played: TEAL } as const

/** a cup with two handles on a foot, drawn */
function trophy(cx: number, cy: number, r: number, color: string): string {
  const p = (x: number, y: number) => `${f(cx + x * r)} ${f(cy + y * r)}`
  return `<g fill="${color}">
<path d="M${p(-0.5, -0.8)}L${p(0.5, -0.8)}C${p(0.5, -0.1)} ${p(0.3, 0.25)} ${p(0, 0.3)}C${p(-0.3, 0.25)} ${p(-0.5, -0.1)} ${p(-0.5, -0.8)}Z"/>
<path d="M${p(-0.5, -0.65)}C${p(-0.95, -0.65)} ${p(-0.9, -0.05)} ${p(-0.38, -0.05)}M${p(0.5, -0.65)}C${p(0.95, -0.65)} ${p(0.9, -0.05)} ${p(0.38, -0.05)}" fill="none" stroke="${color}" stroke-width="${f(r * 0.09)}" stroke-linecap="round"/>
<rect x="${f(cx - r * 0.07)}" y="${f(cy + r * 0.28)}" width="${f(r * 0.14)}" height="${f(r * 0.32)}"/>
<rect x="${f(cx - r * 0.36)}" y="${f(cy + r * 0.58)}" width="${f(r * 0.72)}" height="${f(r * 0.16)}" rx="${f(r * 0.05)}"/>
</g>`
}

export function cupCardSvg(c: { week: string; row: CupRow; players: number; final: boolean }, size: CupSize, measure: Measure): string {
  const { w: W, h: H } = CUP_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.58 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.84
  const z = (n: number) => n * k
  const cx = W / 2
  const width = W - 2 * z(110)
  const medal = c.final ? medalOf(c.row.rank) : 'played'
  const color = METAL[medal]
  const name = rowLabel(c.row)
  const place = !c.final ? `فعلاً نفر ${fa(c.row.rank)}` : c.row.rank <= 3 ? MEDAL_NAME[medal] : `نفر ${fa(c.row.rank)} از ${fa(c.players)}`
  const fit = (s: string, sz: number) => { let x = sz; while (x > sz * 0.5 && measure(s, 'black', x) > width) x -= 2; return x }

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="32%" r="80%"><stop offset="0" stop-color="#3b2f12"/><stop offset="0.5" stop-color="#141c3a"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  const art = z(wide ? 190 : 300)
  // what the column adds up to, so it can be centred above the foot
  const block = art + z(52) * 1.6 + z(40) * 1.9 + z(92) * 1.5 + z(130) * 1.25 + z(60) * 1.7 + z(44) * 1.9
  let y = Math.max(z(40), (H - z(wide ? 70 : 130) - block) / 2)
  parts.push(trophy(cx, y + art * 0.52, art * 0.55, color))
  y += art + z(52)
  parts.push(text(cx, y, 'جام جمعهٔ تاریخ ایران', 'bold', z(52), TEAL, 'middle'))
  y += z(52) * 0.6 + z(40) * 1.2
  parts.push(text(cx, y, cupDateLabel(c.week), 'bold', z(40), IVORY, 'middle', 0.8))
  y += z(40) * 0.7 + z(92) * 1.1
  parts.push(text(cx, y, name, 'black', fit(name, z(92)), IVORY, 'middle'))
  y += z(92) * 0.4 + z(130)
  parts.push(text(cx, y, `${fa(c.row.score)} از ${fa(CUP_QUESTIONS)}`, 'black', z(130), GOLD, 'middle'))
  y += z(130) * 0.25 + z(60) * 1.1
  parts.push(text(cx, y, place, 'black', z(60), color, 'middle'))
  y += z(60) * 0.6 + z(44) * 1.3
  parts.push(text(cx, y, `در ${secondsFa(c.row.ms)} ثانیه · جمعهٔ بعد ساعت ۲۱ تو هم بیا`, 'bold', fit(`در ${secondsFa(c.row.ms)} ثانیه · جمعهٔ بعد ساعت ۲۱ تو هم بیا`, z(44)), IVORY, 'middle', 0.85))
  parts.push(text(cx, H - z(wide ? 40 : 62), 'iiraan.com/cup', 'bold', z(wide ? 40 : 38), IVORY, 'middle', 0.75))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
