import * as THREE from 'three'

export type TextureKind =
  | 'sasanian-brick'
  | 'weathered-brick'
  | 'mudbrick'
  | 'limestone'
  | 'turquoise-tile'
  | 'lapis-tile'
  | 'baharestan-carpet'
  | 'joshaghan-marble'
  | 'kufic-band'
  | 'desert-ground'
  | 'stone-plaza'
  | 'water-tile'

/** Deterministic pseudo-random for crisp repeatable procedural textures (0 KB external downloads). */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class ProceduralTextureBank {
  private cache = new Map<string, THREE.CanvasTexture>()

  get(kind: TextureKind, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
    const key = `${kind}:${repeatX}:${repeatY}`
    const existing = this.cache.get(key)
    if (existing) return existing

    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const ctx = canvas.getContext('2d')
    if (ctx) {
      this.paint(ctx, 256, 256, kind)
    }

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
    tex.anisotropy = 4
    tex.needsUpdate = true
    this.cache.set(key, tex)
    return tex
  }

  private paint(ctx: CanvasRenderingContext2D, w: number, h: number, kind: TextureKind) {
    const rand = mulberry32(kind.split('').reduce((s, c) => s * 31 + c.charCodeAt(0), 7))

    if (kind === 'sasanian-brick' || kind === 'weathered-brick') {
      const weathered = kind === 'weathered-brick'
      ctx.fillStyle = weathered ? '#8d735b' : '#b88b5a'
      ctx.fillRect(0, 0, w, h)
      const rows = 16
      const cols = 8
      const rh = h / rows
      const cw = w / cols
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5)
        for (let c = -1; c <= cols; c++) {
          const jitter = (rand() - 0.5) * 24
          const baseR = (weathered ? 168 : 206) + jitter
          const baseG = (weathered ? 132 : 154) + jitter * 0.8
          const baseB = (weathered ? 96 : 102) + jitter * 0.6
          ctx.fillStyle = `rgb(${Math.round(baseR)},${Math.round(baseG)},${Math.round(baseB)})`
          ctx.fillRect(c * cw + offset + 1.5, r * rh + 1.5, cw - 3, rh - 3)
          if (weathered && rand() < 0.14) {
            ctx.fillStyle = 'rgba(65, 48, 34, 0.25)'
            ctx.fillRect(c * cw + offset + 2, r * rh + 2, cw * 0.6, rh * 0.6)
          }
        }
      }
      return
    }

    if (kind === 'mudbrick') {
      ctx.fillStyle = '#c49d71'
      ctx.fillRect(0, 0, w, h)
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = `rgba(120, 82, 48, ${0.06 + rand() * 0.1})`
        ctx.fillRect(0, y, w, 4)
      }
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,210,0.14)' : 'rgba(90,56,28,0.16)'
        ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 6, 1 + rand() * 3)
      }
      return
    }

    if (kind === 'limestone') {
      ctx.fillStyle = '#d9d1c1'
      ctx.fillRect(0, 0, w, h)
      const rows = 8
      const cols = 4
      const rh = h / rows
      const cw = w / cols
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw * 0.5)
        for (let c = -1; c <= cols; c++) {
          const v = 205 + (rand() - 0.5) * 20
          ctx.fillStyle = `rgb(${Math.round(v)},${Math.round(v - 7)},${Math.round(v - 18)})`
          ctx.fillRect(c * cw + offset + 1, r * rh + 1, cw - 2, rh - 2)
        }
      }
      for (let i = 0; i < 250; i++) {
        ctx.fillStyle = 'rgba(110, 98, 82, 0.08)'
        ctx.fillRect(rand() * w, rand() * h, 3 + rand() * 8, 1.5)
      }
      return
    }

    if (kind === 'turquoise-tile' || kind === 'lapis-tile') {
      const lapis = kind === 'lapis-tile'
      ctx.fillStyle = lapis ? '#163578' : '#0f9488'
      ctx.fillRect(0, 0, w, h)
      const step = 32
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          // Diamond girih motif
          ctx.strokeStyle = lapis ? 'rgba(245, 196, 81, 0.72)' : 'rgba(254, 243, 199, 0.65)'
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(x + step / 2, y + 3)
          ctx.lineTo(x + step - 3, y + step / 2)
          ctx.lineTo(x + step / 2, y + step - 3)
          ctx.lineTo(x + 3, y + step / 2)
          ctx.closePath()
          ctx.stroke()

          // Inner rosette dot
          ctx.fillStyle = lapis ? '#2dd4bf' : '#f59e0b'
          ctx.beginPath()
          ctx.arc(x + step / 2, y + step / 2, 3.2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      return
    }

    if (kind === 'baharestan-carpet') {
      // Sasanian royal garden tapestry motif
      ctx.fillStyle = '#7c1d2c'
      ctx.fillRect(0, 0, w, h)
      // Golden border
      ctx.strokeStyle = '#f5b841'
      ctx.lineWidth = 14
      ctx.strokeRect(10, 10, w - 20, h - 20)
      ctx.strokeStyle = '#14b8a6'
      ctx.lineWidth = 4
      ctx.strokeRect(24, 24, w - 48, h - 48)
      // Four-garden water cross
      ctx.fillStyle = '#0d9488'
      ctx.fillRect(w / 2 - 8, 28, 16, h - 56)
      ctx.fillRect(28, h / 2 - 8, w - 56, 16)
      // Central golden medallion
      ctx.fillStyle = '#f59e0b'
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, 26, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#1e3a8a'
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, 16, 0, Math.PI * 2)
      ctx.fill()
      // Corner floral diamonds
      const corners = [
        [68, 68],
        [w - 68, 68],
        [68, h - 68],
        [w - 68, h - 68],
      ]
      for (const [cx, cy] of corners) {
        ctx.fillStyle = '#fbbf24'
        ctx.beginPath()
        ctx.moveTo(cx, cy - 18)
        ctx.lineTo(cx + 18, cy)
        ctx.lineTo(cx, cy + 18)
        ctx.lineTo(cx - 18, cy)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#10b981'
        ctx.beginPath()
        ctx.arc(cx, cy, 7, 0, Math.PI * 2)
        ctx.fill()
      }
      return
    }

    if (kind === 'joshaghan-marble') {
      ctx.fillStyle = '#f5f3ee'
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = 'rgba(180, 174, 164, 0.35)'
      ctx.lineWidth = 1.5
      for (let i = 0; i < 18; i++) {
        ctx.beginPath()
        let x = rand() * w
        let y = 0
        ctx.moveTo(x, y)
        while (y < h) {
          y += 24
          x += (rand() - 0.5) * 28
          ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
      // Subtle block joints
      ctx.strokeStyle = 'rgba(148, 142, 132, 0.22)'
      ctx.lineWidth = 1
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
      return
    }

    if (kind === 'kufic-band') {
      ctx.fillStyle = '#b47a44'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#f4d9a6'
      // Stylized geometric Kufic brick band
      for (let x = 8; x < w - 8; x += 24) {
        ctx.fillRect(x, 28, 6, h - 56)
        ctx.fillRect(x, h - 40, 16, 12)
        if ((x / 24) % 2 === 0) {
          ctx.fillRect(x + 10, 52, 6, h - 92)
          ctx.fillRect(x + 6, 28, 12, 10)
        }
      }
      ctx.fillStyle = '#7c4e24'
      ctx.fillRect(0, 0, w, 14)
      ctx.fillRect(0, h - 14, w, 14)
      return
    }

    if (kind === 'desert-ground') {
      ctx.fillStyle = '#e5cfa8'
      ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,248,230,0.22)' : 'rgba(164,122,74,0.16)'
        ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 14, 2 + rand() * 4)
      }
      return
    }

    if (kind === 'stone-plaza') {
      ctx.fillStyle = '#ded4c2'
      ctx.fillRect(0, 0, w, h)
      const step = 32
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const v = 212 + (rand() - 0.5) * 14
          ctx.fillStyle = `rgb(${Math.round(v)},${Math.round(v - 9)},${Math.round(v - 22)})`
          ctx.fillRect(x + 1, y + 1, step - 2, step - 2)
        }
      }
      return
    }

    // water-tile
    ctx.fillStyle = '#0f8c8c'
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = 'rgba(186, 250, 244, 0.18)'
      ctx.fillRect(rand() * w, rand() * h, 14 + rand() * 24, 2)
    }
  }

  dispose() {
    for (const tex of this.cache.values()) {
      tex.dispose()
    }
    this.cache.clear()
  }
}
