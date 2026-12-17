/* A duel as an image: who leads, with how many right answers in how many seconds, the next players under them, and
 * the dare. Words and drawn shapes only. Four sizes. Pure: text measuring is injected (as in card.ts). */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { DUEL_SIZES, playerLabel, secondsFa, type DuelPlay, type DuelSize } from '../duel/model'
import { DUEL_QUESTIONS } from '../duel/questions'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'

/** two crossed blades, drawn */
function swords(cx: number, cy: number, r: number): string {
  const blade = (rot: number) => `<g transform="rotate(${rot})"><path d="M0 ${f(-r)}L${f(r * 0.09)} ${f(-r * 0.78)}L${f(r * 0.07)} ${f(r * 0.42)}L${f(-r * 0.07)} ${f(r * 0.42)}L${f(-r * 0.09)} ${f(-r * 0.78)}Z" fill="${IVORY}" fill-opacity="0.92"/><rect x="${f(-r * 0.3)}" y="${f(r * 0.42)}" width="${f(r * 0.6)}" height="${f(r * 0.09)}" rx="${f(r * 0.04)}" fill="${GOLD}"/><rect x="${f(-r * 0.06)}" y="${f(r * 0.5)}" width="${f(r * 0.12)}" height="${f(r * 0.34)}" rx="${f(r * 0.05)}" fill="${GOLD}"/><circle cy="${f(r * 0.9)}" r="${f(r * 0.09)}" fill="${GOLD}"/></g>`
  return `<g transform="translate(${f(cx)} ${f(cy)})">${blade(38)}${blade(-38)}</g>`
}

export function duelCardSvg(plays: readonly DuelPlay[], size: DuelSize, measure: Measure): string {
  const { w: W, h: H } = DUEL_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.6 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.84
  const z = (n: number) => n * k
  const cx = W / 2
  const width = W - 2 * z(wide ? 150 : 110)
  const top = plays[0]
  const rest = plays.slice(1, wide ? 2 : 4)
  const fit = (s: string, face: 'bold' | 'black', sz: number, w: number) => { let x = sz; while (x > sz * 0.5 && measure(s, face, x) > w) x -= 2; return x }

  const rowH = z(86)
  const h = { art: z(210), kicker: z(44) * 2, name: z(96) * 1.4, score: z(150) * 1.15, time: z(40) * 2.2, rows: rest.length ? rest.length * rowH + z(40) : 0, dare: z(60) * 2 }
  const block = Object.values(h).reduce((a, b) => a + b, 0)
  const foot = z(wide ? 80 : 120)
  let y = Math.max(z(50), (H - foot - block) / 2)

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="36%" r="75%"><stop offset="0" stop-color="#3a1220"/><stop offset="0.55" stop-color="#151a33"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  parts.push(swords(cx, y + h.art * 0.5, h.art * 0.46))
  y += h.art + z(44)
  parts.push(text(cx, y, 'دوئل تاریخ ایران', 'bold', z(44), TEAL, 'middle'))
  y += z(44) + z(96)
  const name = top ? playerLabel(top, 0) : 'دوئل'
  parts.push(text(cx, y, name, 'black', fit(name, 'black', z(96), width), IVORY, 'middle'))
  y += z(96) * 0.4 + z(150)
  parts.push(text(cx, y, top ? `${fa(top.score)} از ${fa(DUEL_QUESTIONS)}` : `${fa(DUEL_QUESTIONS)} پرسش`, 'black', z(150), GOLD, 'middle'))
  y += z(150) * 0.15 + z(40) * 1.5
  parts.push(text(cx, y, top ? `در ${secondsFa(top.ms)} ثانیه` : 'شصت ثانیه', 'bold', z(40), IVORY, 'middle', 0.85))
  y += z(40) * 0.7

  if (rest.length) {
    y += z(40)
    rest.forEach((p, i) => {
      const ry = y + i * rowH
      parts.push(`<rect x="${f(cx - width / 2)}" y="${f(ry)}" width="${f(width)}" height="${f(rowH - z(14))}" rx="${f(z(22))}" fill="${IVORY}" fill-opacity="0.06" stroke="${GOLD}" stroke-opacity="0.25" stroke-width="2"/>`)
      const label = `${fa(i + 2)}. ${playerLabel(p, i + 1)}`
      parts.push(text(cx + width / 2 - z(30), ry + rowH * 0.52, label, 'bold', fit(label, 'bold', z(36), width * 0.55), IVORY, 'end'))
      parts.push(text(cx - width / 2 + z(30), ry + rowH * 0.52, `${fa(p.score)} از ${fa(DUEL_QUESTIONS)} · ${secondsFa(p.ms)} ث`, 'bold', z(32), GOLD, 'start'))
    })
    y += rest.length * rowH
  }
  y += z(60) * 1.5
  parts.push(text(cx, y, plays.length > 1 ? 'تو هم بیا: همان پنج پرسش، شصت ثانیه' : 'می‌توانی مرا ببری؟', 'black', fit('تو هم بیا: همان پنج پرسش، شصت ثانیه', 'black', z(60), width), GOLD, 'middle'))
  parts.push(text(cx, H - z(wide ? 46 : 64), 'iiraan.com/duel', 'bold', z(wide ? 40 : 38), IVORY, 'middle', 0.75))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
