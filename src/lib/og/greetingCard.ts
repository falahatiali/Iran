/* The greeting card (یلدا و نوروز) as an SVG, in four sizes and six designs. Everything on it is drawn here from
 * plain shapes: no photo, no outside image, so there is no licence to check and nothing to download. Pure: text
 * measuring is injected (as in card.ts), so the route and the tests share one drawing. */
import { esc, text, wrap, type FontFace, type Measure } from './card'
import { GREETING_SIZES, greetingLine, occasionYear, type Design, type Greeting, type GreetingSize } from '../greeting/model'
import { POET_NAME } from '../../data/greeting/verses'

interface Theme {
  /** the big greeting line */
  head: string
  /** the verse and names */
  ink: string
  /** small lines, rules, the frame */
  accent: string
  /** the site's name at the foot */
  foot: string
  /** background, then the ornaments; `k` is the scale against a 1080-wide story */
  paint: (W: number, H: number, k: number, wide: boolean) => string
  /** a soft plate behind the words, for designs whose pattern runs under them */
  plate?: { fill: string; opacity: number; stroke: string }
}

const f = (n: number) => n.toFixed(1)

/** a small fixed-seed generator: the same card is the same picture every time */
function rand(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function starPoints(cx: number, cy: number, r: number, inner: number, n: number, rot = -Math.PI / 2): string {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI / n) * i + rot
    const rr = i % 2 ? r * inner : r
    return `${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))}`
  }).join(' ')
}

/* ---------- ornaments ---------- */

/** a whole pomegranate with its crown */
function pomegranate(cx: number, cy: number, r: number, tilt: number): string {
  const crown = Array.from({ length: 5 }, (_, i) => {
    const x = -r * 0.26 + (r * 0.52 * i) / 4
    return `L${f(x - r * 0.05)} ${f(-r * 1.0)}L${f(x)} ${f(-r * 1.3 - (i === 2 ? r * 0.06 : 0))}L${f(x + r * 0.05)} ${f(-r * 1.0)}`
  }).join('')
  return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${tilt})">
<path d="M${f(-r * 0.26)} ${f(-r * 0.9)}${crown}L${f(r * 0.26)} ${f(-r * 0.9)}Z" fill="#8f1428" stroke="#e8c873" stroke-width="${f(r * 0.03)}" stroke-linejoin="round"/>
<ellipse rx="${f(r)}" ry="${f(r * 0.95)}" fill="url(#pomBody)" stroke="#e8c873" stroke-opacity="0.75" stroke-width="${f(r * 0.03)}"/>
<path d="M${f(-r * 0.62)} ${f(-r * 0.42)}Q${f(-r * 0.3)} ${f(-r * 0.78)} ${f(r * 0.12)} ${f(-r * 0.74)}" fill="none" stroke="#fff" stroke-opacity="0.32" stroke-width="${f(r * 0.07)}" stroke-linecap="round"/>
</g>`
}

/** a pomegranate cut open: the pith and its rings of seeds */
function cutPomegranate(cx: number, cy: number, r: number, tilt: number): string {
  const seeds: string[] = []
  const ring = (n: number, rad: number, size: number, off: number) => {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + off
      const x = rad * Math.cos(a), y = rad * Math.sin(a)
      seeds.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(size * 0.72)}" ry="${f(size)}" transform="rotate(${f((a * 180) / Math.PI + 90)} ${f(x)} ${f(y)})" fill="url(#aril)"/>`)
    }
  }
  ring(14, r * 0.66, r * 0.115, 0)
  ring(9, r * 0.4, r * 0.105, 0.3)
  ring(4, r * 0.15, r * 0.095, 0.1)
  return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${tilt})">
<path d="M${f(-r * 0.2)} ${f(-r * 0.92)}L${f(-r * 0.16)} ${f(-r * 1.2)}L${f(-r * 0.05)} ${f(-r * 1.02)}L0 ${f(-r * 1.26)}L${f(r * 0.05)} ${f(-r * 1.02)}L${f(r * 0.16)} ${f(-r * 1.2)}L${f(r * 0.2)} ${f(-r * 0.92)}Z" fill="#8f1428" stroke="#e8c873" stroke-width="${f(r * 0.03)}" stroke-linejoin="round"/>
<circle r="${f(r)}" fill="#a3182f" stroke="#e8c873" stroke-opacity="0.75" stroke-width="${f(r * 0.03)}"/>
<circle r="${f(r * 0.86)}" fill="#f8e6d2"/>
${seeds.join('')}
</g>`
}

/** a single seed, for scattering */
const aril = (x: number, y: number, s: number, rot: number, o: number) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s * 0.7)}" ry="${f(s)}" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="url(#aril)" opacity="${o.toFixed(2)}"/>`

function leaf(x: number, y: number, len: number, rot: number, fill: string, o = 1): string {
  return `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" d="M0 0C${f(len * 0.3)} ${f(-len * 0.32)} ${f(len * 0.75)} ${f(-len * 0.26)} ${f(len)} 0C${f(len * 0.75)} ${f(len * 0.26)} ${f(len * 0.3)} ${f(len * 0.32)} 0 0Z" fill="${fill}" opacity="${o}"/>`
}

/** a cypress, the tree of Persian gardens and miniatures */
function cypress(x: number, base: number, h: number, fill: string): string {
  const w = h * 0.17
  return `<path d="M${f(x)} ${f(base - h)}C${f(x + w * 0.5)} ${f(base - h * 0.72)} ${f(x + w)} ${f(base - h * 0.34)} ${f(x + w * 0.62)} ${f(base - h * 0.06)}L${f(x + w * 0.14)} ${f(base - h * 0.06)}L${f(x + w * 0.14)} ${f(base)}L${f(x - w * 0.14)} ${f(base)}L${f(x - w * 0.14)} ${f(base - h * 0.06)}L${f(x - w * 0.62)} ${f(base - h * 0.06)}C${f(x - w)} ${f(base - h * 0.34)} ${f(x - w * 0.5)} ${f(base - h * 0.72)} ${f(x)} ${f(base - h)}Z" fill="${fill}"/>`
}

function sparkle(x: number, y: number, r: number, fill: string, o: number): string {
  return `<polygon points="${starPoints(x, y, r, 0.22, 4)}" fill="${fill}" opacity="${o.toFixed(2)}"/>`
}

/** a five-petalled blossom */
function blossom(x: number, y: number, r: number, rot: number, petal: string, heart: string): string {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = rot + i * 72
    return `<path transform="rotate(${f(a)})" d="M0 0C${f(-r * 0.62)} ${f(-r * 0.3)} ${f(-r * 0.5)} ${f(-r * 1.02)} 0 ${f(-r)}C${f(r * 0.5)} ${f(-r * 1.02)} ${f(r * 0.62)} ${f(-r * 0.3)} 0 0Z" fill="${petal}" stroke="#c96a86" stroke-opacity="0.35" stroke-width="${f(r * 0.04)}"/>`
  }).join('')
  const stamens = Array.from({ length: 5 }, (_, i) => {
    const a = ((rot + i * 72 + 36) * Math.PI) / 180
    return `<circle cx="${f(r * 0.34 * Math.sin(a))}" cy="${f(-r * 0.34 * Math.cos(a))}" r="${f(r * 0.07)}" fill="${heart}"/>`
  }).join('')
  return `<g transform="translate(${f(x)} ${f(y)})">${petals}<circle r="${f(r * 0.16)}" fill="${heart}"/>${stamens}</g>`
}

/** a blossoming branch growing from (x, y) towards `dir` (degrees); `flip` mirrors it */
function branch(x: number, y: number, s: number, dir: number, flip: boolean, seed: number): string {
  const r = rand(seed)
  const wood = '#6b4334'
  const parts = [
    `<path d="M0 0C${f(s * 0.3)} ${f(-s * 0.05)} ${f(s * 0.55)} ${f(-s * 0.22)} ${f(s * 0.98)} ${f(-s * 0.3)}" fill="none" stroke="${wood}" stroke-width="${f(s * 0.03)}" stroke-linecap="round"/>`,
    `<path d="M${f(s * 0.34)} ${f(-s * 0.1)}C${f(s * 0.42)} ${f(-s * 0.26)} ${f(s * 0.5)} ${f(-s * 0.4)} ${f(s * 0.66)} ${f(-s * 0.5)}" fill="none" stroke="${wood}" stroke-width="${f(s * 0.02)}" stroke-linecap="round"/>`,
    `<path d="M${f(s * 0.56)} ${f(-s * 0.2)}C${f(s * 0.66)} ${f(-s * 0.12)} ${f(s * 0.76)} ${f(-s * 0.08)} ${f(s * 0.9)} ${f(-s * 0.1)}" fill="none" stroke="${wood}" stroke-width="${f(s * 0.016)}" stroke-linecap="round"/>`,
  ]
  const spots: [number, number, number][] = [[0.2, -0.04, 0.085], [0.4, -0.2, 0.1], [0.66, -0.5, 0.095], [0.52, -0.36, 0.07], [0.74, -0.25, 0.105], [0.98, -0.3, 0.085], [0.9, -0.1, 0.075], [0.3, -0.1, 0.06], [0.6, -0.16, 0.065]]
  for (const [px, py, pr] of spots) parts.push(blossom(s * px, s * py, s * pr, r() * 72, r() > 0.45 ? '#ffe3ea' : '#fbc6d3', '#d9a441'))
  for (const [px, py] of [[0.12, -0.02], [0.48, -0.3], [0.84, -0.27], [0.8, -0.09]] as const) parts.push(`<ellipse cx="${f(s * px)}" cy="${f(s * py - s * 0.03)}" rx="${f(s * 0.018)}" ry="${f(s * 0.03)}" fill="#f29bb2"/>`)
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${dir}) scale(${flip ? -1 : 1} 1)">${parts.join('')}</g>`
}

/** a dish of sprouted wheat tied with a red ribbon */
function sabzeh(cx: number, base: number, w: number, seed: number): string {
  const r = rand(seed)
  const blades: string[] = []
  const n = 150
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const x0 = cx - w * 0.36 + w * 0.72 * t + (r() - 0.5) * w * 0.02
    const lean = (t - 0.5) * w * 0.9 + (r() - 0.5) * w * 0.16
    const h = w * (0.5 + r() * 0.34) * (1 - Math.abs(t - 0.5) * 0.35)
    const shade = ['#3fae5a', '#58c66c', '#2f9150', '#7ad67c', '#249048'][Math.floor(r() * 5)]
    blades.push(`<path d="M${f(x0)} ${f(base)}Q${f(x0 + lean * 0.12)} ${f(base - h * 0.6)} ${f(x0 + lean)} ${f(base - h)}" fill="none" stroke="${shade}" stroke-width="${f(w * (0.007 + r() * 0.005))}" stroke-linecap="round"/>`)
  }
  const ry = w * 0.075
  const band = base - w * 0.21
  return `<g>
${blades.join('')}
<path d="M${f(cx - w * 0.4)} ${f(band - ry * 0.5)}Q${f(cx)} ${f(band + ry * 1.4)} ${f(cx + w * 0.4)} ${f(band - ry * 0.5)}L${f(cx + w * 0.4)} ${f(band + ry * 0.7)}Q${f(cx)} ${f(band + ry * 2.6)} ${f(cx - w * 0.4)} ${f(band + ry * 0.7)}Z" fill="#c0263c" stroke="#e8c873" stroke-opacity="0.6" stroke-width="${f(w * 0.004)}"/>
<path d="M${f(cx)} ${f(band + ry * 1.5)}l${f(-w * 0.1)} ${f(-w * 0.06)}l${f(w * 0.02)} ${f(w * 0.1)}Zm0 0l${f(w * 0.1)} ${f(-w * 0.06)}l${f(-w * 0.02)} ${f(w * 0.1)}Z" fill="#a31a31"/>
<circle cx="${f(cx)}" cy="${f(band + ry * 1.5)}" r="${f(w * 0.022)}" fill="#d53550"/>
<path d="M${f(cx - w * 0.47)} ${f(base - w * 0.02)}Q${f(cx)} ${f(base + w * 0.1)} ${f(cx + w * 0.47)} ${f(base - w * 0.02)}L${f(cx + w * 0.36)} ${f(base + w * 0.13)}Q${f(cx)} ${f(base + w * 0.19)} ${f(cx - w * 0.36)} ${f(base + w * 0.13)}Z" fill="url(#dish)" stroke="#e8c873" stroke-opacity="0.55" stroke-width="${f(w * 0.005)}"/>
</g>`
}

/** a paisley (بته), the shape of termeh cloth */
function boteh(size: number): string {
  const s = size
  return `<path d="M${f(s * 0.02)} ${f(-s * 0.46)}C${f(s * 0.36)} ${f(-s * 0.4)} ${f(s * 0.46)} ${f(-s * 0.02)} ${f(s * 0.3)} ${f(s * 0.24)}C${f(s * 0.16)} ${f(s * 0.46)} ${f(-s * 0.2)} ${f(s * 0.46)} ${f(-s * 0.3)} ${f(s * 0.2)}C${f(-s * 0.38)} ${f(0)} ${f(-s * 0.2)} ${f(-s * 0.16)} ${f(-s * 0.06)} ${f(-s * 0.1)}C${f(-s * 0.22)} ${f(-s * 0.22)} ${f(-s * 0.22)} ${f(-s * 0.42)} ${f(s * 0.02)} ${f(-s * 0.46)}Z"/>
<path d="M${f(s * 0.02)} ${f(-s * 0.3)}C${f(s * 0.24)} ${f(-s * 0.24)} ${f(s * 0.3)} ${f(0)} ${f(s * 0.18)} ${f(s * 0.18)}C${f(s * 0.08)} ${f(s * 0.32)} ${f(-s * 0.14)} ${f(s * 0.3)} ${f(-s * 0.2)} ${f(s * 0.14)}" fill="none"/>
<circle cx="${f(s * 0.02)}" cy="${f(s * 0.08)}" r="${f(s * 0.06)}"/>`
}

/** the star-and-cross tiling of Persian tilework, as a pattern */
function starCross(id: string, tile: number, star: string, cross: string, line: string): string {
  const c = tile / 2
  const r = tile * 0.5
  const pts = starPoints(c, c, r, 0.765, 8, Math.PI / 8 - Math.PI / 2)
  return `<pattern id="${id}" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><rect width="${tile}" height="${tile}" fill="${cross}"/><polygon points="${pts}" fill="${star}" stroke="${line}" stroke-width="${f(tile * 0.03)}" stroke-linejoin="round"/><polygon points="${starPoints(c, c, r * 0.36, 0.5, 8)}" fill="none" stroke="${line}" stroke-opacity="0.75" stroke-width="${f(tile * 0.018)}"/><circle cx="${c}" cy="${c}" r="${f(tile * 0.045)}" fill="${line}"/></pattern>`
}

const frame = (W: number, H: number, inset: number, color: string, o = 0.5) =>
  `<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - 2 * inset}" rx="${inset + 10}" fill="none" stroke="${color}" stroke-opacity="${o}" stroke-width="2.5"/><rect x="${inset + 13}" y="${inset + 13}" width="${W - 2 * inset - 26}" height="${H - 2 * inset - 26}" rx="${inset}" fill="none" stroke="${color}" stroke-opacity="${(o * 0.35).toFixed(2)}" stroke-width="1.3"/>`

/* ---------- the six designs ---------- */

const THEMES: Record<Design, Theme> = {
  anar: {
    head: '#f6d98a', ink: '#fbeee0', accent: '#e8c873', foot: '#f6d98a',
    paint(W, H, k, wide) {
      const r = rand(11)
      const scatter: string[] = []
      for (let i = 0; i < (wide ? 16 : 30); i++) {
        const top = i % 2 === 0
        const x = wide ? (top ? W * (0.62 + r() * 0.36) : W * r() * 0.3) : W * (0.06 + r() * 0.88)
        const y = wide ? H * (top ? r() * 0.3 : 0.1 + r() * 0.3) : top ? H * (0.03 + r() * 0.1) : H * (0.9 + r() * 0.07)
        scatter.push(aril(x, y, (9 + r() * 9) * k, r() * 360, 0.35 + r() * 0.5))
      }
      const s = wide ? 150 * k * 1.75 : (H > 1500 ? 150 : H > 1200 ? 128 : 104) * k
      const bx = wide ? W * 0.15 : W * 0.3
      const by = wide ? H * 0.74 : H - (H > 1500 ? 520 : H > 1200 ? 262 : 222) * k
      const fruit = wide
        ? `${leaf(bx + s * 0.5, by - s * 0.9, s * 0.8, -28, '#2f7d4f')}${cutPomegranate(bx + s * 0.95, by + s * 0.3, s * 0.72, 14)}${pomegranate(bx, by, s, -10)}`
        : `${leaf(W * 0.5 - s * 0.2, by - s * 1.05, s * 0.9, -150, '#2f7d4f')}${leaf(W * 0.5 + s * 0.1, by - s * 1.0, s * 0.8, -24, '#3b9160')}${cutPomegranate(W * 0.5 + s * 1.05, by + s * 0.1, s * 0.82, 12)}${pomegranate(W * 0.5 - s * 0.7, by, s, -9)}`
      return `<defs>
<radialGradient id="bg" cx="0.5" cy="0.38" r="0.9"><stop offset="0" stop-color="#7a1226"/><stop offset="0.55" stop-color="#3f0914"/><stop offset="1" stop-color="#16040a"/></radialGradient>
<radialGradient id="pomBody" cx="0.36" cy="0.3" r="0.85"><stop offset="0" stop-color="#e2475a"/><stop offset="0.5" stop-color="#b81f37"/><stop offset="1" stop-color="#6d0d1f"/></radialGradient>
<radialGradient id="aril" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#ff8a9a"/><stop offset="0.45" stop-color="#d9233f"/><stop offset="1" stop-color="#8a0f24"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${scatter.join('')}${fruit}${frame(W, H, wide ? 18 : 26, '#e8c873')}`
    },
  },

  shab: {
    head: '#f6d98a', ink: '#f3ead8', accent: '#9be7df', foot: '#f6d98a',
    paint(W, H, k, wide) {
      const r = rand(23)
      const stars: string[] = []
      for (let i = 0; i < (wide ? 70 : 130); i++) {
        const x = r() * W, y = r() * H * (wide ? 0.8 : 0.72)
        const big = r() > 0.9
        stars.push(big ? sparkle(x, y, (9 + r() * 10) * k, '#fff4cf', 0.5 + r() * 0.4) : `<circle cx="${f(x)}" cy="${f(y)}" r="${f((1 + r() * 2.2) * k)}" fill="#f6efe1" opacity="${(0.25 + r() * 0.6).toFixed(2)}"/>`)
      }
      const mr = (wide ? 62 : 96) * k * (wide ? 1.7 : 1)
      const mx = wide ? W * 0.12 : W * 0.76
      const my = wide ? H * 0.26 : H * (H > 1500 ? 0.16 : 0.12)
      const base = H
      const trees: string[] = []
      const hill = `<path d="M0 ${f(base - 150 * k)}Q${f(W * 0.25)} ${f(base - 250 * k)} ${f(W * 0.52)} ${f(base - 170 * k)}T${W} ${f(base - 210 * k)}V${base}H0Z" fill="#050912"/>`
      const tr = rand(5)
      const count = wide ? 5 : 7
      for (let i = 0; i < count; i++) {
        const edge = i < Math.ceil(count / 2)
        const x = edge ? W * (0.04 + i * (wide ? 0.05 : 0.075)) : W * (0.96 - (i - Math.ceil(count / 2)) * (wide ? 0.05 : 0.08))
        trees.push(cypress(x, base - 120 * k, (300 + tr() * 190) * k * (wide ? 0.8 : H > 1500 ? 1 : 0.52), '#050912'))
      }
      return `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071033"/><stop offset="0.6" stop-color="#132a63"/><stop offset="1" stop-color="#27457f"/></linearGradient>
<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff1c2" stop-opacity="0.34"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/></radialGradient>
<mask id="crescent"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${f(mx + mr * 0.42)}" cy="${f(my - mr * 0.18)}" r="${f(mr * 0.88)}" fill="#000"/></mask>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${stars.join('')}
<circle cx="${f(mx)}" cy="${f(my)}" r="${f(mr * 2.6)}" fill="url(#halo)"/>
<circle cx="${f(mx)}" cy="${f(my)}" r="${f(mr)}" fill="#fff1c2" mask="url(#crescent)"/>
${hill}${trees.join('')}${frame(W, H, wide ? 18 : 26, '#e8c873', 0.42)}`
    },
  },

  kashi: {
    head: '#f6d98a', ink: '#f6efe1', accent: '#9be7df', foot: '#f6d98a',
    paint(W, H, k, wide) {
      const tile = Math.round((wide ? 70 : 135) * k * (wide ? 1.75 : 1))
      const rows = wide ? 1 : H > 1500 ? 2 : 1
      const band = tile * rows
      const inset = wide ? 18 : 26
      const x0 = inset + ((W - 2 * inset) % tile) / 2
      const bw = W - 2 * x0
      const bandAt = (y: number) => `<rect x="${f(x0)}" y="${f(y)}" width="${f(bw)}" height="${band}" fill="url(#tiles)"/><rect x="${f(x0)}" y="${f(y)}" width="${f(bw)}" height="${band}" fill="none" stroke="#f2d68b" stroke-width="${f(3 * k)}"/>`
      const top = wide ? inset + 4 : H > 1500 ? 170 : inset + 14
      const bottom = wide ? H - inset - 4 - band : H > 1500 ? H - 330 - band : H - 125 * k - band
      return `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1c52"/><stop offset="0.5" stop-color="#0f2a6e"/><stop offset="1" stop-color="#081643"/></linearGradient>
<pattern id="tiles" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse" patternTransform="translate(${f(x0)} ${f(top)})"><rect width="${tile}" height="${tile}" fill="url(#tile0)"/></pattern>
${starCross('tile0', tile, '#1fb5a8', '#123a8f', '#f6efe1')}
<radialGradient id="glow" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#2ec4b6" stop-opacity="0.22"/><stop offset="1" stop-color="#2ec4b6" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
${bandAt(top)}<g transform="translate(0 ${f(bottom - top)})">${bandAt(top)}</g>
${wide ? '' : frame(W, H, inset, '#e8c873', 0.4)}`
    },
  },

  shokufeh: {
    head: '#a3294a', ink: '#43202e', accent: '#9a6f1f', foot: '#a3294a',
    paint(W, H, k, wide) {
      const r = rand(7)
      const petals: string[] = []
      for (let i = 0; i < (wide ? 12 : 22); i++) {
        const x = r() * W, y = r() * H
        petals.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f((7 + r() * 7) * k)}" ry="${f((12 + r() * 9) * k)}" transform="rotate(${f(r() * 360)} ${f(x)} ${f(y)})" fill="#f7b3c4" opacity="${(0.18 + r() * 0.3).toFixed(2)}"/>`)
      }
      const s = (wide ? 520 : 640) * k * (wide ? 1.2 : 1)
      const a = wide
        ? branch(-20, H * 0.9, s * 0.62, 12, false, 3) + branch(W + 20, H * 0.2, s * 0.62, -22, true, 9)
        : H > 1500 ? branch(-30, H - 500 * k, s * 0.86, 22, false, 3) + branch(W + 30, 290 * k, s * 0.86, -24, true, 9) : branch(-30, H - 215 * k, s * 0.56, 16, false, 3) + branch(W + 30, 125 * k, s * 0.56, -18, true, 9)
      return `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#fff8ef"/><stop offset="0.55" stop-color="#fdeee8"/><stop offset="1" stop-color="#f9d9de"/></linearGradient>
<radialGradient id="sun" cx="0.5" cy="0.42" r="0.55"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${petals.join('')}${a}
<rect width="${W}" height="${H}" fill="url(#sun)"/>
${frame(W, H, wide ? 18 : 26, '#b8862f', 0.55)}`
    },
  },

  sabzeh: {
    head: '#f6d98a', ink: '#f3f6e8', accent: '#bfe8a8', foot: '#f6d98a',
    paint(W, H, k, wide) {
      const r = rand(31)
      const dots: string[] = []
      for (let i = 0; i < (wide ? 20 : 40); i++) dots.push(`<circle cx="${f(r() * W)}" cy="${f(r() * H * 0.7)}" r="${f((1.5 + r() * 3) * k)}" fill="#e8f7c8" opacity="${(0.1 + r() * 0.3).toFixed(2)}"/>`)
      const w = (wide ? 330 : 520) * k * (wide ? 1.75 : 1)
      const dish = wide ? sabzeh(W * 0.15, H * 0.8, w, 4) : sabzeh(W / 2, H - (H > 1500 ? 400 : H > 1200 ? 215 : 185) * k, H > 1500 ? w : H > 1200 ? w * 0.72 : w * 0.52, 4)
      return `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#11533a"/><stop offset="0.55" stop-color="#0a3a2a"/><stop offset="1" stop-color="#051d16"/></linearGradient>
<radialGradient id="glow" cx="0.5" cy="0.3" r="0.6"><stop offset="0" stop-color="#9fe08a" stop-opacity="0.2"/><stop offset="1" stop-color="#9fe08a" stop-opacity="0"/></radialGradient>
<linearGradient id="dish" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6fb0"/><stop offset="1" stop-color="#143f73"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>
${dots.join('')}${dish}${frame(W, H, wide ? 18 : 26, '#e8c873', 0.45)}`
    },
  },

  termeh: {
    head: '#f8dc93', ink: '#fbf0dc', accent: '#f0c46a', foot: '#f8dc93',
    plate: { fill: '#2a0a12', opacity: 0.86, stroke: '#e8c873' },
    paint(W, H, k, wide) {
      const t = Math.round((wide ? 150 : 170) * k * (wide ? 1.75 : 1))
      return `<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a1b22"/><stop offset="0.5" stop-color="#5c1220"/><stop offset="1" stop-color="#3a0b16"/></linearGradient>
<pattern id="boteh" width="${t}" height="${f(t * 1.3)}" patternUnits="userSpaceOnUse">
<g fill="#c8892f" fill-opacity="0.5" stroke="#f0c46a" stroke-opacity="0.85" stroke-width="${f(t * 0.016)}"><g transform="translate(${f(t * 0.27)} ${f(t * 0.36)}) rotate(-14)">${boteh(t * 0.52)}</g><g transform="translate(${f(t * 0.77)} ${f(t * 1.0)}) rotate(166)">${boteh(t * 0.52)}</g></g>
<g fill="#1fa095"><circle cx="${f(t * 0.77)}" cy="${f(t * 0.3)}" r="${f(t * 0.035)}"/><circle cx="${f(t * 0.27)}" cy="${f(t * 0.98)}" r="${f(t * 0.035)}"/></g>
</pattern>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/><rect width="${W}" height="${H}" fill="url(#boteh)"/>
${frame(W, H, wide ? 18 : 26, '#e8c873', 0.7)}`
    },
  },
}

/* ---------- the words ---------- */

interface Sizes { pad: number; top: number; bottom: number; kicker: number; head: number; to: number; verse: number; attr: number; from: number; brand: number }
const SIZES: Record<GreetingSize, Sizes> = {
  // a story keeps clear of the app's own bars at the top and the reply box at the bottom
  story: { pad: 120, top: 400, bottom: 660, kicker: 40, head: 124, to: 54, verse: 66, attr: 32, from: 46, brand: 38 },
  post: { pad: 110, top: 230, bottom: 400, kicker: 36, head: 108, to: 48, verse: 58, attr: 29, from: 42, brand: 34 },
  square: { pad: 110, top: 170, bottom: 300, kicker: 32, head: 92, to: 42, verse: 50, attr: 26, from: 36, brand: 30 },
  wide: { pad: 330, top: 60, bottom: 96, kicker: 24, head: 66, to: 31, verse: 38, attr: 20, from: 27, brand: 24 },
}
/** where each design keeps its ornament, so the words stay clear of it: [top, bottom] added to the safe area */
const ROOM: Record<Design, Partial<Record<GreetingSize, [number, number]>>> = {
  anar: { story: [-140, 180], post: [-100, 60], square: [-70, 95] },
  shab: { story: [0, -160], post: [30, -50], square: [30, -20] },
  kashi: { story: [70, 0], post: [10, -100], square: [30, -20], wide: [40, 56] },
  shokufeh: { story: [60, -60], post: [0, -90], square: [20, -40] },
  sabzeh: { story: [-150, 270], post: [-120, 170], square: [-90, 110] },
  termeh: { story: [-40, -220], post: [-40, -180], square: [-30, -130], wide: [0, 14] },
}

/** The card as an SVG document. */
export function greetingCardSvg(g: Greeting, size: GreetingSize, measure: Measure): string {
  const { w: W, h: H } = GREETING_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? H / 1080 : W / 1080
  const theme = THEMES[g.design]
  const S = SIZES[size]
  const room = ROOM[g.design][size] ?? [0, 0]
  const top = S.top + room[0]
  const bottom = S.bottom + room[1]
  const pad = wide && (g.design === 'kashi' || g.design === 'termeh') ? 150 : S.pad
  const width = W - 2 * pad
  const mid = wide && (g.design === 'anar' || g.design === 'sabzeh') ? W * 0.6 : wide && g.design === 'shab' ? W * 0.56 : W / 2
  const avail = H - top - bottom

  const kicker = occasionYear(g)
  const headText = greetingLine(g)
  const quatrain = g.verse.lines.length > 2
  const attr = `${POET_NAME[g.verse.poet]} ·‏ ${g.verse.where}`

  // the whole block shrinks together until it fits the room the design leaves
  let s = 1
  let lay = layout(s)
  while (lay.block > avail && s > 0.5) { s -= 0.04; lay = layout(s) }

  function layout(scale: number) {
    const z = (n: number) => n * scale
    let headSize = z(S.head)
    // a greeting in two halves («هر روزتان نوروز، نوروزتان پیروز») breaks at its comma, never mid-phrase
    const halves = headText.includes('، ') ? headText.split('، ').map((h0, i, a) => (i < a.length - 1 ? `${h0}،` : h0)) : null
    const cut = (sz: number) => halves ?? wrap(headText, width, 2, 'black', sz, measure)
    if (halves) headSize *= 0.74
    let head = cut(headSize)
    while (headSize > z(S.head) * 0.4 && (!halves && head.length > 1 && measure(headText, 'black', headSize) < width * 1.12 || head.some((l) => measure(l, 'black', headSize) > width))) {
      headSize -= 3
      head = cut(headSize)
    }
    let verseSize = z(quatrain ? S.verse * 0.86 : S.verse)
    const stagger = quatrain ? 0 : Math.min(width * 0.07, z(70))
    while (verseSize > z(S.verse) * 0.5 && g.verse.lines.some((l) => measure(l, 'nastaliq', verseSize) > width - 2 * stagger)) verseSize -= 2
    const lineH = verseSize * (quatrain ? 1.95 : 2.15)
    const to = g.to ? wrap(`برای ${g.to}`, width, 1, 'bold', z(S.to), measure)[0] : null
    const from = g.from ? wrap(`از طرف ${g.from}`, width, 1, 'bold', z(S.from), measure)[0] : null
    const h = {
      kicker: z(S.kicker) * 1.7,
      head: head.length * headSize * 1.3,
      to: to ? z(S.to) * 1.75 : 0,
      rule: z(S.verse) * 0.95,
      verse: g.verse.lines.length * lineH + verseSize * 0.35,
      attr: z(S.attr) * 2.3,
      from: from ? z(S.from) * 2.0 : 0,
    }
    return { z, head, headSize, verseSize, stagger, lineH, to, from, h, block: h.kicker + h.head + h.to + h.rule + h.verse + h.attr + h.from }
  }

  const { z, head, headSize, verseSize, stagger, lineH, to, from, h } = lay
  const parts: string[] = [theme.paint(W, H, k, wide)]
  let y = top + Math.max(0, (avail - lay.block) / 2)

  if (theme.plate) {
    const px = Math.min(pad * 0.5, 70 * k)
    const py = z(S.kicker) * 1.5
    parts.push(`<rect x="${f(pad - px)}" y="${f(y - py)}" width="${f(width + 2 * px)}" height="${f(lay.block + 2 * py)}" rx="${f(36 * k)}" fill="${theme.plate.fill}" fill-opacity="${theme.plate.opacity}" stroke="${theme.plate.stroke}" stroke-opacity="0.7" stroke-width="2"/>`)
    parts.push(`<rect x="${f(pad - px + 12)}" y="${f(y - py + 12)}" width="${f(width + 2 * px - 24)}" height="${f(lay.block + 2 * py - 24)}" rx="${f(28 * k)}" fill="none" stroke="${theme.plate.stroke}" stroke-opacity="0.28" stroke-width="1.2"/>`)
  }

  const line = (s0: string, face: FontFace, sz: number, fill: string, x = mid, o = 1) => text(x, y, s0, face, sz, fill, 'middle', o)

  y += h.kicker * 0.72
  parts.push(line(kicker, 'bold', z(S.kicker), theme.accent))
  y += h.kicker * 0.28
  for (const l of head) { y += headSize * 1.3; const keep = y; y -= headSize * 0.2; parts.push(line(l, 'black', headSize, theme.head)); y = keep }
  if (to) { y += h.to; const keep = y; y -= z(S.to) * 0.45; parts.push(line(to, 'bold', z(S.to), theme.ink)); y = keep }

  // a rule with a lozenge between the greeting and the verse
  const ry = y + h.rule * 0.5
  const rw = Math.min(width * 0.46, 300 * k)
  const d = z(S.verse) * 0.13
  parts.push(`<path d="M${f(mid - rw / 2)} ${f(ry)}H${f(mid - d * 2.4)}M${f(mid + d * 2.4)} ${f(ry)}H${f(mid + rw / 2)}" stroke="${theme.accent}" stroke-opacity="0.6" stroke-width="${f(2 * Math.max(k, 0.6))}"/><path d="M${f(mid)} ${f(ry - d)}L${f(mid + d)} ${f(ry)}L${f(mid)} ${f(ry + d)}L${f(mid - d)} ${f(ry)}Z" fill="${theme.accent}"/>`)
  y += h.rule

  g.verse.lines.forEach((l, i) => {
    y += lineH
    const x = quatrain ? mid : mid + (i === 0 ? stagger : -stagger)
    parts.push(text(x, y - verseSize * 0.55, l, 'nastaliq', verseSize, theme.ink, 'middle'))
  })
  y += verseSize * 0.35
  y += h.attr
  parts.push(text(mid, y - z(S.attr) * 0.75, attr, 'regular', z(S.attr), theme.accent, 'middle', 0.95))
  if (from) { y += h.from; parts.push(text(mid, y - z(S.from) * 0.5, from, 'bold', z(S.from), theme.head, 'middle')) }

  // the foot: the site's name and address
  const fy = wide ? H - 44 : H - (size === 'story' ? 210 : 62)
  const site = 'iiraan.com/greeting'
  if (wide) {
    const fx = g.design === 'kashi' ? W / 2 : mid
    if (theme.plate) {
      const pw = measure(site, 'bold', S.brand * 0.8) + S.brand * 1.6
      parts.push(`<rect x="${f(mid - pw / 2)}" y="${f(fy - S.brand * 1.05)}" width="${f(pw)}" height="${f(S.brand * 1.5)}" rx="${f(S.brand * 0.5)}" fill="${theme.plate.fill}" fill-opacity="${theme.plate.opacity}"/>`)
    }
    const footY = g.design === 'kashi' ? H - 40 - Math.round(70 * k * 1.75) : fy
    parts.push(`<text x="${f(fx)}" y="${f(footY)}" font-family="Vazirmatn" font-weight="700" font-size="${S.brand * 0.8}" fill="${theme.foot}" fill-opacity="0.85" text-anchor="middle" direction="ltr">${esc(site)}</text>`)
  } else if (size !== 'story') {
    // one line at the very foot: the name on the right, the address on the left
    const bs = S.brand * 0.86, ss = S.brand * 0.7
    const wb = measure('تاریخ ایران', 'black', bs), ws = measure(site, 'bold', ss), gap = bs * 0.9
    const total = wb + gap + ws
    if (theme.plate) parts.push(`<rect x="${f(mid - total / 2 - bs)}" y="${f(fy - bs * 1.2)}" width="${f(total + 2 * bs)}" height="${f(bs * 1.75)}" rx="${f(bs * 0.6)}" fill="${theme.plate.fill}" fill-opacity="${theme.plate.opacity}" stroke="${theme.plate.stroke}" stroke-opacity="0.6" stroke-width="1.5"/>`)
    parts.push(text(mid + total / 2 - wb / 2, fy, 'تاریخ ایران', 'black', bs, theme.foot, 'middle'))
    parts.push(`<circle cx="${f(mid + total / 2 - wb - gap / 2)}" cy="${f(fy - bs * 0.3)}" r="${f(bs * 0.09)}" fill="${theme.accent}"/>`)
    parts.push(`<text x="${f(mid - total / 2 + ws / 2)}" y="${f(fy)}" font-family="Vazirmatn" font-weight="700" font-size="${f(ss)}" fill="${theme.ink}" fill-opacity="0.78" text-anchor="middle" direction="ltr">${esc(site)}</text>`)
  } else {
    if (theme.plate) {
      const pw = measure(site, 'bold', S.brand * 0.74) + S.brand * 2.4
      parts.push(`<rect x="${f(mid - pw / 2)}" y="${f(fy - S.brand * 2.35)}" width="${f(pw)}" height="${f(S.brand * 3.0)}" rx="${f(S.brand * 0.8)}" fill="${theme.plate.fill}" fill-opacity="${theme.plate.opacity}" stroke="${theme.plate.stroke}" stroke-opacity="0.6" stroke-width="1.5"/>`)
    }
    parts.push(text(mid, fy - S.brand * 1.0, 'تاریخ ایران', 'black', S.brand, theme.foot, 'middle'))
    parts.push(`<text x="${f(mid)}" y="${f(fy)}" font-family="Vazirmatn" font-weight="700" font-size="${S.brand * 0.74}" fill="${theme.ink}" fill-opacity="0.75" text-anchor="middle" direction="ltr">${esc(site)}</text>`)
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`
}

/** The ornament alone, small, for the design picker (no words, so the page font does not matter). */
export function designSwatchSvg(design: Design): string {
  const W = 540, H = 675
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${THEMES[design].paint(W, H, 0.5, false).replace(/id="([a-zA-Z0-9]+)"/g, `id="${design}-$1"`).replace(/url\(#([a-zA-Z0-9]+)\)/g, `url(#${design}-$1)`)}</svg>`
}
