/* What the build-time cards (scripts/og.ts) and the runtime share cards (server/birthday/cardRender.ts) share: the
 * card fonts, and a text measure that asks resvg itself, cached per word. */
import fs from 'node:fs'
import path from 'node:path'
import type { Resvg } from '@resvg/resvg-js'
import type { FontFace, Measure } from '../../lib/og/card'

export type ResvgClass = typeof Resvg
export interface CardFonts { fontFiles: string[]; loadSystemFonts: false; defaultFontFamily: string }

/** The fonts in scripts/og/fonts (Vazirmatn and Noto Nastaliq Urdu, both OFL); no system font is ever used. */
export function cardFonts(dir: string): CardFonts {
  const fontFiles = fs.readdirSync(dir).filter((f) => f.endsWith('.ttf')).map((f) => path.join(dir, f))
  if (!fontFiles.length) throw new Error(`og: no fonts in ${dir}`)
  return { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Vazirmatn' }
}

const FACE: Record<FontFace, string> = {
  regular: 'font-family="Vazirmatn" font-weight="400"',
  bold: 'font-family="Vazirmatn" font-weight="700"',
  black: 'font-family="Vazirmatn" font-weight="900"',
  nastaliq: 'font-family="Noto Nastaliq Urdu" font-weight="500"',
}

/** Width of a run of text as resvg draws it; each word is measured once at 100px and scaled. */
export function resvgMeasure(R: ResvgClass, font: CardFonts): Measure {
  const cache = new Map<string, number>()
  const raw = (s: string, face: FontFace): number => {
    const key = `${face}|${s}`
    const hit = cache.get(key)
    if (hit !== undefined) return hit
    const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="200"><text x="10" y="150" ${FACE[face]} font-size="100" direction="rtl">\u200F${esc}</text></svg>`
    const box = new R(svg, { font }).getBBox()
    const w = box ? box.width : 0
    if (cache.size > 20_000) cache.clear()
    cache.set(key, w)
    return w
  }
  return (s, face, size) => {
    const words = s.split(' ')
    const space = raw('ا ا', face) - 2 * raw('ا', face)
    return (words.reduce((n, w) => n + raw(w, face), 0) + space * (words.length - 1)) * (size / 100)
  }
}
