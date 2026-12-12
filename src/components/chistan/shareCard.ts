/* Draws the picture card of a finished game on a canvas (lib/chistan/card.ts says what is on it) and hands it to the
 * phone's share sheet, or saves it as a PNG where files cannot be shared. Loaded only when the button is pressed. */
import { cardModel, type CardModel, type CardTile } from '../../lib/chistan/card'
import type { DayResult } from '../../lib/chistan/game'

const W = 1080, H = 1350
const GOLD = '#d9b45a', BRIGHT = '#f2d68b', IVORY = '#f6efe1', NIGHT = '#070d1f'
const TILE: Record<CardTile['kind'], [string, string]> = { right: ['#2f8f58', '#bff0d2'], close: ['#b8923a', '#fff3cf'], wrong: ['#8a1a2c', '#ffd0d6'] }

function star(c: CanvasRenderingContext2D, x: number, y: number, n: number, outer: number, inner: number, turn = 0) {
  c.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + turn + (i * Math.PI) / n, r = i % 2 ? inner : outer
    c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a))
  }
  c.closePath()
}

function arrow(c: CanvasRenderingContext2D, x: number, y: number, dir: CardTile['arrow'], color: string) {
  c.strokeStyle = color; c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round'
  c.beginPath()
  if (dir === null) { c.moveTo(x - 24, y + 2); c.lineTo(x - 6, y + 20); c.lineTo(x + 26, y - 18) }
  else if (dir === 'same') { c.moveTo(x - 20, y - 10); c.lineTo(x + 20, y - 10); c.moveTo(x - 20, y + 10); c.lineTo(x + 20, y + 10) }
  else {
    // the past is at the right of a Persian line: «later» points left
    const s = dir === 'later' ? -1 : 1
    c.moveTo(x - 26 * s, y); c.lineTo(x + 26 * s, y); c.moveTo(x + 6 * s, y - 20); c.lineTo(x + 26 * s, y); c.lineTo(x + 6 * s, y + 20)
  }
  c.stroke()
}

export function drawCard(canvas: HTMLCanvasElement, m: CardModel) {
  canvas.width = W; canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'
  const bg = c.createRadialGradient(W / 2, 380, 40, W / 2, 520, 1100)
  bg.addColorStop(0, '#1a3478'); bg.addColorStop(0.45, '#0f1f4b'); bg.addColorStop(1, NIGHT)
  c.fillStyle = bg; c.fillRect(0, 0, W, H)
  // a faint lattice of eight-point stars
  c.strokeStyle = 'rgba(217,180,90,.07)'; c.lineWidth = 2
  for (let y = 0; y <= H; y += 108) for (let x = 0; x <= W; x += 108) { star(c, x, y, 8, 46, 30); c.stroke() }
  // the frame
  c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(40, 40, W - 80, H - 80)
  c.strokeStyle = 'rgba(217,180,90,.4)'; c.lineWidth = 2; c.strokeRect(58, 58, W - 116, H - 116)

  // the shamsa
  const cy = 300
  const glow = c.createRadialGradient(W / 2, cy, 20, W / 2, cy, 260)
  glow.addColorStop(0, m.won ? 'rgba(242,214,139,.5)' : 'rgba(155,28,49,.45)'); glow.addColorStop(1, 'rgba(7,13,31,0)')
  c.fillStyle = glow; c.fillRect(0, 0, W, 620)
  c.strokeStyle = 'rgba(217,180,90,.45)'; c.lineWidth = 3; star(c, W / 2, cy, 16, 172, 156, Math.PI / 16); c.stroke()
  c.strokeStyle = BRIGHT; c.lineWidth = 4; star(c, W / 2, cy, 16, 180, 162); c.stroke()
  c.fillStyle = '#0b1634'; c.beginPath(); c.arc(W / 2, cy, 128, 0, Math.PI * 2); c.fill()
  c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke()
  c.fillStyle = BRIGHT; c.font = '900 150px Vazirmatn, Tahoma, sans-serif'
  c.fillText(m.won ? '✓' : '؟', W / 2, cy + 52)

  c.fillStyle = BRIGHT; c.font = '900 84px Vazirmatn, Tahoma, sans-serif'; c.fillText(m.title, W / 2, 600)
  c.fillStyle = 'rgba(246,239,225,.75)'; c.font = '500 38px Vazirmatn, Tahoma, sans-serif'; c.fillText(`${m.number} · ${m.day}`, W / 2, 662)

  c.fillStyle = IVORY; c.font = '900 120px Vazirmatn, Tahoma, sans-serif'; c.fillText(m.score, W / 2, 812)
  c.fillStyle = 'rgba(246,239,225,.7)'; c.font = '500 36px Vazirmatn, Tahoma, sans-serif'
  c.fillText([m.scoreNote, m.rank ? `لقب: ${m.rank}` : null].filter(Boolean).join(' · '), W / 2, 870)

  // one tile per guess, the first at the right
  const size = 104, gap = 22, n = m.tiles.length
  const total = n * size + (n - 1) * gap
  m.tiles.forEach((t, i) => {
    const x = W / 2 + total / 2 - size - i * (size + gap), y = 920
    c.fillStyle = TILE[t.kind][0]
    c.beginPath(); c.roundRect(x, y, size, size, 22); c.fill()
    c.strokeStyle = 'rgba(246,239,225,.35)'; c.lineWidth = 3; c.stroke()
    arrow(c, x + size / 2, y + size / 2, t.arrow, TILE[t.kind][1])
  })

  const facts = [`${String(m.candles).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])} شمع روشن ماند`, m.points ? `${m.points} امتیاز` : null, m.streak].filter(Boolean).join('  ·  ')
  c.fillStyle = BRIGHT; c.font = '700 40px Vazirmatn, Tahoma, sans-serif'; c.fillText(facts, W / 2, 1110)
  c.fillStyle = 'rgba(246,239,225,.7)'; c.font = '500 32px Vazirmatn, Tahoma, sans-serif'; c.fillText(m.invite, W / 2, 1186)
  c.direction = 'ltr'
  c.fillStyle = GOLD; c.font = '700 40px Vazirmatn, Tahoma, sans-serif'; c.fillText(m.site, W / 2, 1258)
}

export async function shareCard(date: string, r: DayResult, streak: number): Promise<void> {
  const m = cardModel(date, r, streak)
  try { await Promise.all(['900 84px Vazirmatn', '700 40px Vazirmatn', '500 36px Vazirmatn'].map((f) => document.fonts.load(f, m.title))) } catch { /* the fallback font draws it */ }
  const canvas = document.createElement('canvas')
  drawCard(canvas, m)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) return
  const file = new File([blob], m.fileName, { type: 'image/png' })
  try {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: m.title }); return }
  } catch { return /* cancelled */ }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = m.fileName
  document.body.append(a); a.click(); a.remove()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
}
