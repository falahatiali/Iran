import { fitLines } from '../../lib/verseReader'

/** Draws a bayt as a 1080×1350 card: parchment, a gold double frame, the two hemistichs and the attribution. Browser only. */
export async function verseCardBlob(lines: readonly string[], cite: string): Promise<Blob | null> {
  const W = 1080, H = 1350
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')
  if (!g) return null
  const font = (px: number) => `700 ${px}px "Library Naskh", Vazirmatn, serif`
  try { await document.fonts.load(font(56), lines.join(' ')) } catch { /* draw with the fallback */ }

  const bg = g.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#fbf4e2'); bg.addColorStop(1, '#efdcb4')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  g.strokeStyle = '#b8862f'
  g.lineWidth = 6; g.strokeRect(54, 54, W - 108, H - 108)
  g.lineWidth = 2; g.strokeRect(74, 74, W - 148, H - 148)
  // four corner rosettes
  for (const [x, y] of [[74, 74], [W - 74, 74], [74, H - 74], [W - 74, H - 74]] as const) {
    g.save(); g.translate(x, y); g.fillStyle = '#b8862f'
    for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -13, 5, 13, 0, 0, Math.PI * 2); g.fill() }
    g.fillStyle = '#122c58'; g.beginPath(); g.arc(0, 0, 6, 0, Math.PI * 2); g.fill(); g.restore()
  }

  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'
  const maxW = W - 260
  let px = 60
  g.font = font(px)
  const wrap = () => lines.flatMap((l) => fitLines(l, maxW, (s) => g.measureText(s).width))
  let rows = wrap()
  while (rows.length > 6 && px > 38) { px -= 4; g.font = font(px); rows = wrap() }
  const lh = px * 1.9
  const gap = lines.length > 1 ? px * 0.9 : 0
  const blockH = rows.length * lh + gap
  let y = H / 2 - blockH / 2 - 40 + lh / 2
  g.fillStyle = '#1d1a12'
  let lineIndex = 0, used = 0
  for (const r of rows) {
    g.fillText(r, W / 2, y)
    y += lh
    used += 1
    const partRows = fitLines(lines[lineIndex] ?? '', maxW, (s) => g.measureText(s).width).length
    if (used === partRows && lineIndex < lines.length - 1) { y += gap; lineIndex += 1; used = 0 }
  }
  // divider and attribution
  g.fillStyle = '#b8862f'
  g.beginPath(); g.moveTo(W / 2, y + 30); g.lineTo(W / 2 + 14, y + 44); g.lineTo(W / 2, y + 58); g.lineTo(W / 2 - 14, y + 44); g.closePath(); g.fill()
  g.fillStyle = '#6b4a12'; g.font = `500 34px Vazirmatn, sans-serif`
  g.fillText(cite, W / 2, y + 110)
  g.fillStyle = '#8a6a3a'; g.font = `500 28px Vazirmatn, sans-serif`
  g.direction = 'ltr'
  g.fillText('iiraan.com', W / 2, H - 130)
  return new Promise((res) => c.toBlob(res, 'image/png'))
}

/** Hands a card image to the system share sheet when the browser can share files, otherwise downloads it.
 * Returns 'shared' or 'downloaded' (or 'none' when there was nothing to share). */
export async function shareOrDownload(blob: Blob | null, fileName: string, text: string): Promise<'shared' | 'downloaded' | 'none'> {
  if (!blob) return 'none'
  const file = new File([blob], fileName, { type: blob.type || 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'shared' } catch { /* cancelled: fall through to a download */ }
  }
  downloadBlob(blob, fileName)
  return 'downloaded'
}

/** Saves an image to the reader's device. Browser only. */
export function downloadBlob(blob: Blob, fileName: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = fileName
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
