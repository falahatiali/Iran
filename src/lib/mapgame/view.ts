/* The window onto the map of /mapgame: zoom `k` (1 = the whole country) around the centre (cx, cy), in map units. */
export interface View { k: number; cx: number; cy: number }
export interface Size { width: number; height: number }

export const MAX_ZOOM = 14

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** keeps the zoom in range and the window inside the map */
export function clampView(v: View, map: Size): View {
  const k = clamp(v.k, 1, MAX_ZOOM)
  const hw = map.width / k / 2, hh = map.height / k / 2
  return { k, cx: clamp(v.cx, hw, map.width - hw), cy: clamp(v.cy, hh, map.height - hh) }
}

export const wholeMap = (map: Size): View => ({ k: 1, cx: map.width / 2, cy: map.height / 2 })

export const viewBox = (v: View, map: Size) => {
  const w = map.width / v.k, h = map.height / v.k
  return { x: v.cx - w / 2, y: v.cy - h / 2, w, h }
}

/** zoom by `factor`, keeping the map point (x, y) where it is on the screen */
export function zoomAt(v: View, factor: number, x: number, y: number, map: Size): View {
  const k = clamp(v.k * factor, 1, MAX_ZOOM)
  const s = v.k / k
  return clampView({ k, cx: x + (v.cx - x) * s, cy: y + (v.cy - y) * s }, map)
}

/** the window that holds a box (x, y, width, height) with a little room around it */
export function fitBox([x, y, w, h]: readonly [number, number, number, number], map: Size): View {
  return clampView({ k: Math.min(map.width / (w * 1.15), map.height / (h * 1.15)), cx: x + w / 2, cy: y + h / 2 }, map)
}
