/* One frame of «ایران در یک دقیقه» as an image: a story frame (1080×1920) for saving and for the video, and a wide
 * one for link previews. Words and drawn shapes only; the words are the frame's own (lib/minute/model.ts). Pure:
 * text measuring is injected (as in card.ts). */
import { esc, star, text, wrap, GOLD, IVORY, TEAL, type FontFace, type Measure } from './card'
import { LAYER_LABEL, MINUTE_SIZES, type Frame, type MinuteSize, type Story } from '../minute/model'

const f = (n: number) => n.toFixed(1)
const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const NIGHT = '#0b1424'
const READING = '#e7b7a0'

/** The largest size (from `from` down to `to`) at which `s` wraps into the box. */
function fitBlock(s: string, face: FontFace, width: number, height: number, from: number, to: number, leading: number, measure: Measure): { size: number; lines: string[] } {
  for (let size = from; size > to; size -= 2) {
    const lines = wrap(s, width, 99, face, size, measure)
    if (lines.length * size * leading <= height) return { size, lines }
  }
  return { size: to, lines: wrap(s, width, Math.max(1, Math.floor(height / (to * leading))), face, to, measure) }
}

export function minuteFrameSvg(story: Pick<Story, 'key' | 'day'>, frame: Frame, index: number, count: number, size: MinuteSize, measure: Measure): string {
  const { w: W, h: H } = MINUTE_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.5 : 1
  const z = (n: number) => n * k
  const cx = W / 2
  const side = z(wide ? 160 : 96)
  const width = W - 2 * side
  const reading = frame.layer === 'reading'
  const accent = reading ? READING : GOLD
  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="30%" r="85%"><stop offset="0" stop-color="${reading ? '#3a2430' : '#17384a'}"/><stop offset="0.55" stop-color="#121a38"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  // the head: what this is, which day, which frame
  const top = z(wide ? 80 : 190)
  parts.push(text(W - side, top, 'ایران در یک دقیقه', 'bold', z(38), TEAL, 'end'))
  parts.push(text(side, top, story.day, 'bold', z(38), IVORY, 'start', 0.8))
  const dotGap = z(14), dotW = (width - dotGap * (count - 1)) / count
  for (let i = 0; i < count; i++) {
    // right to left: the first frame is the rightmost mark
    parts.push(`<rect x="${f(W - side - dotW - i * (dotW + dotGap))}" y="${f(top + z(34))}" width="${f(dotW)}" height="${f(z(8))}" rx="${f(z(4))}" fill="${i <= index ? accent : IVORY}" fill-opacity="${i <= index ? 0.95 : 0.18}"/>`)
  }

  const bodyTop = top + z(wide ? 70 : 150)
  const bodyBottom = H - z(wide ? 80 : 210)
  const room = bodyBottom - bodyTop
  // what stands in the body, measured first so the block sits in the middle
  const blocks: { h: number; draw: (y: number) => void }[] = []
  const line = (s: string, face: FontFace, sz: number, fill: string, opacity = 1) => blocks.push({ h: sz * 1.7, draw: (y) => { parts.push(text(cx, y + sz * 1.15, s, face, sz, fill, 'middle', opacity)) } })
  const para = (s: string, face: FontFace, from: number, to: number, leading: number, fill: string, h: number) => {
    const b = fitBlock(s, face, width, h, from, to, leading, measure)
    blocks.push({ h: b.lines.length * b.size * leading, draw: (y) => { b.lines.forEach((l, i) => parts.push(text(cx, y + b.size * (i * leading + 1), l, face, b.size, fill, 'middle'))) } })
  }
  const gap = (h: number) => blocks.push({ h, draw: () => undefined })

  if (frame.layer) {
    const label = LAYER_LABEL[frame.layer]
    const lw = measure(label, 'bold', z(36)) + z(64)
    blocks.push({ h: z(70), draw: (y) => {
      parts.push(`<rect x="${f(cx - lw / 2)}" y="${f(y)}" width="${f(lw)}" height="${f(z(64))}" rx="${f(z(32))}" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/>`)
      parts.push(text(cx, y + z(45), label, 'bold', z(36), accent, 'middle'))
    } })
    gap(z(26))
  }
  if (frame.kind !== 'open' && frame.kind !== 'close') { line(frame.kicker, 'bold', z(54), TEAL); gap(z(30)) }
  const footH = frame.foot ? z(46) * 3.6 : 0
  const used = () => blocks.reduce((n, b) => n + b.h, 0)
  if (frame.title) {
    const big = frame.kind === 'open' || frame.kind === 'close'
    para(frame.title, 'black', z(big ? 170 : 120), z(60), 1.45, big ? GOLD : IVORY, Math.max(z(160), (room - used() - footH) * (frame.text ? 0.4 : 1)))
  }
  if (frame.text) para(frame.text, 'bold', z(76), z(38), 1.75, IVORY, Math.max(z(200), room - used() - footH))
  // a line with Latin letters is left to the page: the card's font lacks some transliteration letters, and a
  // source's name must not be drawn with letters missing
  const items = frame.items?.filter((it) => !it.latin)
  const hidden = (frame.items?.length ?? 0) - (items?.length ?? 0)
  const foot = hidden > 0
    ? (items?.length ? `و ${fa(hidden)} منبع دیگر به خط لاتین. نام و پیوند همه در برگ امروز است.` : `${fa(hidden)} منبع به خط لاتین. نام و پیوندشان در برگ امروز است.`)
    : frame.foot
  if (items?.length) {
    const rowH = Math.min(z(wide ? 110 : 180), (room - used() - footH) / items.length)
    items.forEach((it) => {
      blocks.push({ h: rowH, draw: (y) => {
        const h = rowH - z(18)
        parts.push(`<rect x="${f(side)}" y="${f(y)}" width="${f(width)}" height="${f(h)}" rx="${f(z(26))}" fill="${IVORY}" fill-opacity="0.06" stroke="${GOLD}" stroke-opacity="0.28" stroke-width="2"/>`)
        const sideW = it.side ? measure(it.side, 'bold', z(40)) + z(50) : 0
        const mainSize = z(50)
        const [main] = wrap(it.main, width - z(70) - sideW, 1, 'bold', mainSize, measure)
        parts.push(text(W - side - z(34), y + h / 2 + mainSize * 0.35, main ?? '', 'bold', mainSize, IVORY, 'end'))
        if (it.side) parts.push(text(side + z(34), y + h / 2 + z(40) * 0.35, it.side, 'bold', z(40), GOLD, 'start'))
      } })
    })
  }
  if (foot) { gap(z(34)); para(foot, 'bold', z(46), z(30), 1.6, IVORY, z(46) * 3.4) }

  let y = bodyTop + Math.max(0, (room - used()) / 2)
  for (const b of blocks) { b.draw(y); y += b.h }

  // the address is Latin: drawn left to right on its own line
  parts.push(`<text x="${f(cx)}" y="${f(H - z(wide ? 44 : 96))}" direction="ltr" text-anchor="middle" font-family="Vazirmatn" font-weight="700" font-size="${f(z(wide ? 44 : 40))}" fill="${IVORY}" fill-opacity="0.75">${esc(`iiraan.com/minute/${story.key}`)}</text>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
