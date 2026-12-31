/* The picture of a finished endless run, drawn on a canvas in the browser and saved as a PNG (or handed to the
 * phone's share sheet where files can be shared). Loaded only when its button is pressed. */
import { fa } from '../../../lib/format'

const W = 1080, H = 1080
const GOLD = '#d9b45a', BRIGHT = '#f2d68b', IVORY = '#f6efe1'
const FONT = 'Vazirmatn, Tahoma, sans-serif'

export interface EndlessCard { right: number; best: number; cause: string; rules: string[] }

function star(c: CanvasRenderingContext2D, x: number, y: number, n: number, outer: number, inner: number) {
  c.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? inner : outer
    c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a))
  }
  c.closePath()
}

export function drawEndlessCard(canvas: HTMLCanvasElement, m: EndlessCard) {
  canvas.width = W; canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'
  const bg = c.createRadialGradient(W / 2, 360, 40, W / 2, 520, 900)
  bg.addColorStop(0, '#1a3478'); bg.addColorStop(0.5, '#0f1f4b'); bg.addColorStop(1, '#070d1f')
  c.fillStyle = bg; c.fillRect(0, 0, W, H)
  c.strokeStyle = 'rgba(217,180,90,.07)'; c.lineWidth = 2
  for (let y = 0; y <= H; y += 108) for (let x = 0; x <= W; x += 108) { star(c, x, y, 8, 46, 30); c.stroke() }
  c.strokeStyle = GOLD; c.lineWidth = 4; c.strokeRect(40, 40, W - 80, H - 80)
  c.strokeStyle = 'rgba(217,180,90,.4)'; c.lineWidth = 2; c.strokeRect(58, 58, W - 116, H - 116)

  c.fillStyle = BRIGHT; c.font = `900 76px ${FONT}`; c.fillText('ایرانِ بی‌پایان', W / 2, 190)
  c.fillStyle = 'rgba(246,239,225,.75)'; c.font = `500 36px ${FONT}`; c.fillText('نقشه‌بازی', W / 2, 250)

  c.strokeStyle = BRIGHT; c.lineWidth = 4; star(c, W / 2, 500, 16, 200, 180); c.stroke()
  c.fillStyle = '#0b1634'; c.beginPath(); c.arc(W / 2, 500, 150, 0, Math.PI * 2); c.fill()
  c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke()
  c.fillStyle = IVORY; c.font = `900 170px ${FONT}`; c.fillText(fa(m.right), W / 2, 560)

  c.fillStyle = IVORY; c.font = `800 52px ${FONT}`; c.fillText('پرسش دوام آوردم', W / 2, 780)
  c.fillStyle = 'rgba(246,239,225,.8)'; c.font = `500 34px ${FONT}`
  if (m.rules.length) c.fillText(`با این قانون‌ها: ${m.rules.join('، ')}`, W / 2, 850, W - 160)
  c.fillText(`بهترین رکورد: ${fa(m.best)}`, W / 2, 910)
  c.fillStyle = GOLD; c.font = `700 34px ${FONT}`; c.fillText('iiraan.com/mapgame', W / 2, 990)
}

export async function saveEndlessCard(m: EndlessCard): Promise<void> {
  const canvas = document.createElement('canvas')
  try { await document.fonts?.load(`900 76px ${FONT}`) } catch { /* the fallback font draws it */ }
  drawEndlessCard(canvas, m)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) return
  const file = new File([blob], 'iran-endless.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'ایرانِ بی‌پایان' }); return } catch { /* dismissed: save it instead */ }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = file.name
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
