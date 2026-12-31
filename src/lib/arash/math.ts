/* Deterministic arithmetic for the «آرش کمانگیر» simulation. The same run must give the same result in every
 * browser and on the server, bit for bit, so the simulation uses only what IEEE 754 fixes exactly: + - * /,
 * Math.sqrt, floor, min, max, abs and integer operations. Math.sin, cos, pow, hypot and atan2 may differ in the
 * last bit between engines, so they never appear in src/lib/arash/sim.ts; the trigonometry it needs is here. */

export const TAU = 6.283185307179586
const HALF_PI = 1.5707963267948966

/** sine from a fixed polynomial (error under 2e-7): slower than Math.sin, identical everywhere */
export function dsin(x: number): number {
  let r = x - Math.floor(x / TAU) * TAU
  if (r > Math.PI) r -= TAU
  if (r > HALF_PI) r = Math.PI - r
  else if (r < -HALF_PI) r = -Math.PI - r
  const r2 = r * r
  return r * (1 + r2 * (-0.16666666666666666 + r2 * (0.008333333333333333 + r2 * (-0.0001984126984126984 + r2 * (0.0000027557319223985893 + r2 * -2.505210838544172e-8)))))
}
export const dcos = (x: number): number => dsin(x + HALF_PI)

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t

/** mulberry32: a small seeded generator over 32-bit integers */
export interface Rng { s: number }
export const rngOf = (seed: number): Rng => ({ s: seed | 0 })
export function rnd(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) | 0
  let t = Math.imul(r.s ^ (r.s >>> 15), 1 | r.s)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const rndIn = (r: Rng, lo: number, hi: number): number => lo + rnd(r) * (hi - lo)

/** in-place shuffle driven by the run's generator */
export function shuffle<T>(r: Rng, a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd(r) * (i + 1))
    const t = a[i]!; a[i] = a[j]!; a[j] = t
  }
  return a
}
