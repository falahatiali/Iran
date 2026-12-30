/* The picture of «چهار گوشهٔ من»: where the towns fall on the province map, and the threads that join them to one
 * knot in the middle, like four warps of a carpet meeting. Pure numbers and path strings, read by the page (SVG
 * elements) and by the card (SVG text), so the two draw the same picture. */
import { PROVINCE_MAP } from '../../data/provinces/map'
import { fa } from '../format'
import type { Corner } from './model'

export type Pt = readonly [x: number, y: number]

/** A place on the province map's own plane (equirectangular, as data/provinces/map.ts draws it). */
export const project = (lat: number, lon: number): Pt => [(lon - PROVINCE_MAP.lon0) * PROVINCE_MAP.scale * PROVINCE_MAP.cos, (PROVINCE_MAP.lat0 - lat) * PROVINCE_MAP.scale]

export const centroid = (pts: readonly Pt[]): Pt => [pts.reduce((n, p) => n + p[0], 0) / pts.length, pts.reduce((n, p) => n + p[1], 0) / pts.length]

/** Pins that sit closer than `gap` are pushed apart (each by half the shortfall), a few rounds, so none hides another. */
export function spread(pts: readonly Pt[], gap: number): Pt[] {
  const out = pts.map((p) => [...p] as [number, number])
  for (let round = 0; round < 24; round++) {
    let moved = false
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j][0] - out[i][0], dy = out[j][1] - out[i][1]
        const d = Math.hypot(dx, dy)
        if (d >= gap) continue
        // two pins on the very same spot part sideways, the first one to the left
        const ux = d === 0 ? 1 : dx / d, uy = d === 0 ? 0 : dy / d
        const push = (gap - d) / 2
        out[i][0] -= ux * push; out[i][1] -= uy * push
        out[j][0] += ux * push; out[j][1] += uy * push
        moved = true
      }
    }
    if (!moved) break
  }
  return out
}

const f = (n: number) => n.toFixed(1)

/** A thread from a pin to the knot: a gentle curve, all bending the same way so four of them swirl into the knot. */
export function threadPath(from: Pt, to: Pt, bend = 0.22): string {
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2
  const dx = to[0] - from[0], dy = to[1] - from[1]
  return `M${f(from[0])} ${f(from[1])}Q${f(mx - dy * bend)} ${f(my + dx * bend)} ${f(to[0])} ${f(to[1])}`
}

/** The points of an eight-pointed star (the site's shamseh), for a polygon. */
export function starPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI / 8) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.55 : r
    return `${f(cx + rr * Math.cos(a))},${f(cy + rr * Math.sin(a))}`
  }).join(' ')
}

export interface Pin {
  slug: string
  name: string
  /** where the pin is drawn, and where the town really is (they differ only when pins were pushed apart) */
  at: Pt
  true: Pt
  /** «۱» or «۱·۳»: the slots it was picked for, as numbers */
  label: string
  /** province slug, to light its outline */
  province: string | null
}
export interface Scene { knot: Pt; pins: Pin[]; threads: string[] }

/** The whole drawing in map units; `gap` is the pin size, in the same units. */
export function sceneOf(corners: readonly Corner[], gap = 30): Scene {
  const real = corners.map((c) => project(c.town.lat, c.town.lon))
  const at = spread(real, gap)
  const knot = centroid(real)
  return {
    knot,
    pins: corners.map((c, i) => ({
      slug: c.town.slug, name: c.town.name, at: at[i], true: real[i], province: c.town.province,
      label: c.roles.map((r) => fa(r + 1)).join('·'),
    })),
    threads: at.map((p) => threadPath(p, knot)),
  }
}
