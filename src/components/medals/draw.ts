/* Small helpers for drawing the medals' emblems in a 200 × 200 box centred on (100, 100). */
export const A = 'var(--a)' // the light of the metal: the figure
export const B = 'var(--b)' // its middle tone: shade and detail
export const C = 'var(--c)' // its dark: the field behind the figure

const n = (x: number) => String(Math.round(x * 10) / 10)

/** a point at radius r and angle deg (0 = right, clockwise) around (cx, cy) */
export const polar = (r: number, deg: number, cx = 100, cy = 100): [number, number] => {
  const t = (deg * Math.PI) / 180
  return [cx + r * Math.cos(t), cy + r * Math.sin(t)]
}

export const pt = (p: readonly [number, number]) => `${n(p[0])} ${n(p[1])}`
export const poly = (ps: readonly (readonly [number, number])[]) => `M${ps.map(pt).join('L')}Z`
export const range = (count: number) => Array.from({ length: count }, (_, i) => i)

/** a regular star: `points` tips at radius `outer`, the notches at `inner` */
export const star = (points: number, outer: number, inner: number, cx = 100, cy = 100, rot = -90) =>
  poly(range(points * 2).map((i) => polar(i % 2 ? inner : outer, rot + (i * 180) / points, cx, cy)))

/** battlements along a horizontal line: `count` merlons between x0 and x1, standing `h` high above y */
export const crenels = (x0: number, x1: number, y: number, count: number, h: number) => {
  const w = (x1 - x0) / (count * 2 - 1)
  return range(count).map((i) => `M${n(x0 + i * 2 * w)} ${n(y)}v${-h}h${n(w)}v${h}Z`).join('')
}
