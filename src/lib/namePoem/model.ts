/* «شعر پنهان در نام تو»: an acrostic from Hafez. For each letter of a name, one ghazal of the Divan whose opening line
 * begins with that letter. Only real opening lines are used, each with its ghazal number (Ganjoor's edition, as on the
 * site's Hafez pages); nothing is composed or changed. The pick is deterministic: the same name and round give the
 * same poem, so a link shows what its sender saw. Pure. */
export interface Opening { n: number; first: readonly [string, string] }
export type Index = ReadonlyMap<string, readonly Opening[]>

const FOLD: Record<string, string> = { 'ي': 'ی', 'ى': 'ی', 'ك': 'ک', 'ة': 'ه', 'ۀ': 'ه', 'أ': 'ا', 'إ': 'ا', 'ٱ': 'ا', 'آ': 'ا', 'ؤ': 'و', 'ئ': 'ی' }
const isMark = (code: number) => code === 0x200c || code === 0x200d || code === 0x640 || code === 0x670 || (code >= 0x64b && code <= 0x65f)
/** the letters a text is made of, as a poem's first letters are read: marks and spaces dropped, Arabic forms folded; Persian letters only */
export function lettersOf(text: string): string[] {
  const out: string[] = []
  for (const raw of [...text.normalize('NFC')]) {
    const code = raw.codePointAt(0)!
    if (isMark(code) || /\s/.test(raw)) continue
    const ch = FOLD[raw] ?? raw
    if (/^[\u0621-\u063a\u0641-\u064a\u067e\u0686\u0698\u06a9\u06af\u06cc]$/.test(ch) && ch !== 'ء') out.push(ch)
  }
  return out
}
/** the first letter of a line, or null */
export const startOf = (line: string): string | null => lettersOf(line)[0] ?? null

export function indexOf(openings: readonly Opening[]): Index {
  const m = new Map<string, Opening[]>()
  for (const o of openings) {
    const s = startOf(o.first[0])
    if (s) (m.get(s) ?? m.set(s, []).get(s)!).push(o)
  }
  return m
}

/** a small stable number from a text (FNV-1a) */
export function hash(s: string): number {
  let h = 0x811c9dc5
  for (const c of s) { h ^= c.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0 }
  return h >>> 0
}

export interface Line { letter: string; opening: Opening | null }
/** one line per letter of the name; `round` picks another poem for the same name; a ghazal is not used twice while another is free */
export function acrostic(name: string, index: Index, round = 0): Line[] {
  const used = new Set<number>()
  return lettersOf(name).slice(0, 24).map((letter, i) => {
    const list = index.get(letter) ?? []
    if (!list.length) return { letter, opening: null }
    const start = hash(`${lettersOf(name).join('')}|${i}|${round}`) % list.length
    for (let k = 0; k < list.length; k++) {
      const o = list[(start + k) % list.length]
      if (!used.has(o.n)) { used.add(o.n); return { letter, opening: o } }
    }
    return { letter, opening: list[start] }
  })
}
export const parseNamePoem = (s: Record<string, unknown>): { n?: string; r?: number } => ({
  ...(typeof s.n === 'string' && s.n.length > 0 && s.n.length <= 40 ? { n: s.n } : {}),
  ...(typeof s.r === 'number' && Number.isInteger(s.r) && s.r >= 0 && s.r < 1000 ? { r: s.r } : {}),
})
