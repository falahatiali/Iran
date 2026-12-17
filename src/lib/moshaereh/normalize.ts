/* Persian normalization and fuzzy verse matching for Live Moshaereh («مشاعرهٔ زنده»). */

const DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g
const ZWNJ_ZWJ = /(?:\u200C|\u200D|\u200E|\u200F|\uFEFF)/g
const NON_PERSIAN = /[^ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی]/g
const NON_PERSIAN_OR_SPACE = /[^ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی\s]/g

export const PERSIAN_ALPHABET = 'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی' as const

/** Phonetic sibling letters used automatically when a required letter has almost no unused verses left. */
export const RARE_FALLBACKS: Readonly<Record<string, string>> = {
  ژ: 'ز',
  ض: 'ز',
  ظ: 'ز',
  ذ: 'ز',
  ث: 'س',
  ص: 'س',
  ط: 'ت',
  ح: 'ه',
  ع: 'ا',
  غ: 'ق',
}

/** Normalize Arabic/Persian letter variants and strip diacritics. Keeps spaces. */
export function normalizePersianText(input: string): string {
  return input
    .replace(DIACRITICS, '')
    .replace(/[يیىئ]/g, 'ی')
    .replace(/[كک]/g, 'ک')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ةۀ]/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(ZWNJ_ZWJ, '')
    .replace(NON_PERSIAN_OR_SPACE, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Compact letter-only form (no spaces, no ZWNJ, no punctuation) for strict comparison and letter extraction. */
export function normalizeLetters(input: string): string {
  return normalizePersianText(input).replace(NON_PERSIAN, '')
}

/** First normalized Persian letter of a verse, or empty string if none. */
export function firstLetter(text: string): string {
  const n = normalizeLetters(text)
  return n.length > 0 ? n[0] : ''
}

/** Last normalized Persian letter of a verse, or empty string if none. */
export function lastLetter(text: string): string {
  const n = normalizeLetters(text)
  return n.length > 0 ? n[n.length - 1] : ''
}

/** Allowed starting letters given the required letter and how many unused verses remain for it. */
export function allowedStartingLetters(required: string, remainingForRequired: number): { allowed: string[]; fallback: string | null } {
  if (remainingForRequired >= 6) return { allowed: [required], fallback: null }
  const fb = RARE_FALLBACKS[required] ?? null
  return fb ? { allowed: [required, fb], fallback: fb } : { allowed: [required], fallback: null }
}

/** Bounded Levenshtein edit distance; returns maxDist + 1 immediately when distance exceeds maxDist. */
export function boundedEditDistance(a: string, b: string, maxDist: number): number {
  const la = a.length
  const lb = b.length
  if (Math.abs(la - lb) > maxDist) return maxDist + 1
  if (la === 0) return lb
  if (lb === 0) return la

  let prev = new Int32Array(lb + 1)
  let curr = new Int32Array(lb + 1)
  for (let j = 0; j <= lb; j++) prev[j] = j

  for (let i = 1; i <= la; i++) {
    curr[0] = i
    let rowMin = curr[0]
    const ca = a.charCodeAt(i - 1)
    for (let j = 1; j <= lb; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1
      const del = prev[j] + 1
      const ins = curr[j - 1] + 1
      const sub = prev[j - 1] + cost
      const v = del < ins ? (del < sub ? del : sub) : (ins < sub ? ins : sub)
      curr[j] = v
      if (v < rowMin) rowMin = v
    }
    if (rowMin > maxDist) return maxDist + 1
    const tmp = prev; prev = curr; curr = tmp
  }
  return prev[lb]
}

/** Similarity in [0, 1] between two compact normalized strings; 0 if too far apart. */
export function compactSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length)
  if (maxLen === 0) return 0
  const maxDist = Math.max(2, Math.floor(maxLen * 0.22))
  const d = boundedEditDistance(a, b, maxDist)
  if (d > maxDist) return 0
  return 1 - d / maxLen
}
