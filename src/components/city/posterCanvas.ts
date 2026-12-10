/* The reader's copy of a city poster: the prebuilt JPEG, with their name written into its empty slot on this device.
 * Nothing is uploaded; the name never leaves the browser. Browser only. */
import { nameSlot, sanitizeName, type PosterSize } from '../../lib/city/poster'

async function fetchBlob(src: string): Promise<Blob> {
  const res = await fetch(src)
  if (!res.ok) throw new Error(`poster ${res.status}`)
  return res.blob()
}

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('poster image'))
    img.src = URL.createObjectURL(blob)
  })
}

export async function posterBlob(src: string | Blob, size: PosterSize, rawName: string): Promise<Blob> {
  const base = typeof src === 'string' ? await fetchBlob(src) : src
  const name = sanitizeName(rawName)
  if (!name) return base
  const img = await loadImage(base)
  const c = document.createElement('canvas')
  c.width = img.naturalWidth
  c.height = img.naturalHeight
  const g = c.getContext('2d')
  if (!g) return base
  g.drawImage(img, 0, 0)
  URL.revokeObjectURL(img.src)
  const slot = nameSlot(size)
  // the Persian face must be ready before the first glyph is drawn, or the canvas falls back to a system font
  try { await document.fonts.ready; await document.fonts.load(`900 ${slot.px}px Vazirmatn`, name) } catch { /* draw with what is there */ }
  let px = slot.px
  const font = () => `900 ${px}px Vazirmatn, Tahoma, sans-serif`
  g.font = font()
  while (g.measureText(name).width > slot.maxW && px > 22) { px -= 2; g.font = font() }
  g.direction = 'rtl'
  g.textAlign = slot.align === 'right' ? 'right' : 'center'
  g.textBaseline = 'alphabetic'
  g.fillStyle = '#f6efe1'
  g.fillText(name, slot.x, slot.y)
  return new Promise((resolve) => c.toBlob((b) => resolve(b ?? base), 'image/jpeg', 0.9))
}
