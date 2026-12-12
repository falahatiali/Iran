/* A small seeded generator: the same seed always gives the same puzzle, so nothing has to be stored. */
import { createHmac } from 'node:crypto'

export interface Rng {
  /** an integer in [0, n) */
  int(n: number): number
  /** an integer in [a, b] */
  between(a: number, b: number): number
  pick<T>(list: readonly T[]): T
  shuffle<T>(list: readonly T[]): T[]
  sample<T>(list: readonly T[], k: number): T[]
}

export function seeded(secret: string, label: string): Rng {
  const h = createHmac('sha256', secret).update(label).digest()
  let a = h.readUInt32LE(0), b = h.readUInt32LE(4), c = h.readUInt32LE(8), d = h.readUInt32LE(12)
  // sfc32
  const next = () => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0
    const t = (a + b + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (c << 21) | (c >>> 11)
    c = (c + t) | 0
    return (t >>> 0) / 4294967296
  }
  for (let i = 0; i < 12; i++) next()
  const int = (n: number) => Math.floor(next() * n)
  const shuffle = <T>(list: readonly T[]) => {
    const out = [...list]
    for (let i = out.length - 1; i > 0; i--) { const j = int(i + 1); [out[i], out[j]] = [out[j], out[i]] }
    return out
  }
  return { int, between: (lo, hi) => lo + int(hi - lo + 1), pick: (list) => list[int(list.length)], shuffle, sample: (list, k) => shuffle(list).slice(0, k) }
}
