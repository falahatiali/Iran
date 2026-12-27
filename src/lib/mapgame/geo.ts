/* The province outlines as numbers: used to check that a place falls in its province, and to frame a province. */

/** the outlines are written as M x,y then relative pairs after l, closed by z (scripts/province-map.ts) */
export const rings = (d: string): [number, number][][] => d.split('z').filter(Boolean).map((part) => {
  const n = part.match(/-?(\d+(\.\d+)?|\.\d+)/g)!.map(Number)
  let x = n[0], y = n[1]
  const out: [number, number][] = [[x, y]]
  for (let i = 2; i < n.length; i += 2) out.push([(x += n[i]), (y += n[i + 1])])
  return out
})

/** 0 inside the shape, else the distance to its border, in map units */
export function distanceOutside(x: number, y: number, d: string): number {
  let inside = false, edge = Infinity
  for (const r of rings(d)) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [ax, ay] = r[j], [bx, by] = r[i]
      if (by > y !== ay > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) inside = !inside
      const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)))
      edge = Math.min(edge, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
    }
  }
  return inside ? 0 : edge
}
