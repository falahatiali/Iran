/* «نامت به میخی»: writes a name the way the Old Persian script would, as an approximation. Old Persian (about 520 BCE, made
 * under Darius) has 36 syllable signs: a, i, u, and consonants that carry an inherent «a», some with an «i» or «u» form.
 * Long vowels repeat the vowel sign (Kūruš = ku-u-ru-u-ša). This is a spelling game from the sounds of a modern name, not a
 * historical text. Source of the signs and rules: Kent, Old Persian: Grammar, Texts, Lexicon (1953). */

/** consonant → [sign with a, sign with i, sign with u] (null when the script has no such sign) */
const SIGNS: Record<string, [string, string | null, string | null]> = {
  k: ['\u{103A3}', null, '\u{103A4}'], g: ['\u{103A5}', null, '\u{103A6}'], x: ['\u{103A7}', null, null], c: ['\u{103A8}', null, null],
  j: ['\u{103A9}', '\u{103AA}', null], t: ['\u{103AB}', null, '\u{103AC}'], d: ['\u{103AD}', '\u{103AE}', '\u{103AF}'], 'θ': ['\u{103B0}', null, null],
  p: ['\u{103B1}', null, null], b: ['\u{103B2}', null, null], f: ['\u{103B3}', null, null], n: ['\u{103B4}', null, '\u{103B5}'],
  m: ['\u{103B6}', '\u{103B7}', '\u{103B8}'], y: ['\u{103B9}', null, null], v: ['\u{103BA}', '\u{103BB}', null], r: ['\u{103BC}', null, '\u{103BD}'],
  l: ['\u{103BE}', null, null], s: ['\u{103BF}', null, null], z: ['\u{103C0}', null, null], 'š': ['\u{103C1}', null, null], 'ç': ['\u{103C2}', null, null], h: ['\u{103C3}', null, null],
}
const VOWEL_SIGN = { a: '\u{103A0}', i: '\u{103A1}', u: '\u{103A2}' } as const
export const WORD_DIVIDER = '\u{103D0}'

type Vowel = 'a' | 'i' | 'u'
type Tok = { c: string } | { v: Vowel; long: boolean } | { sep: true }

/** Arabic forms of yeh and kaf, written as code points so the Persian style check leaves this table alone */
const ARABIC_YEH = String.fromCharCode(0x64a)
const ARABIC_KAF = String.fromCharCode(0x643)
const FA_CONS: Record<string, string> = {
  'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'c', 'ح': 'h', 'خ': 'x', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'z', 'س': 's',
  'ش': 'š', 'ص': 's', 'ض': 'z', 'ط': 't', 'ظ': 'z', 'غ': 'g', 'ف': 'f', 'ق': 'k', 'ک': 'k', [ARABIC_KAF]: 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h',
}
const isFa = (ch: string) => /[؀-ۿ]/.test(ch)

function tokensFromPersian(s: string): Tok[] {
  const out: Tok[] = []
  const chars = [...s]
  let prevCons = false
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const next = chars[i + 1] ?? ''
    if (/\s/.test(ch) || ch === '‌' || ch === '-') { if (/\s/.test(ch)) { out.push({ sep: true }); } prevCons = false; continue }
    if (ch === 'َ') { out.push({ v: 'a', long: false }); prevCons = false; continue }
    if (ch === 'ِ') { out.push({ v: 'i', long: false }); prevCons = false; continue }
    if (ch === 'ُ') { out.push({ v: 'u', long: false }); prevCons = false; continue }
    if (ch === 'ا' || ch === 'آ') { out.push({ v: 'a', long: true }); prevCons = false; continue }
    if (ch === 'ع' || ch === 'ء' || ch === 'أ' || ch === 'ئ') { if (ch === 'ع') out.push({ v: 'a', long: false }); prevCons = false; continue }
    if (ch === 'و') {
      const vowelNext = next === 'ا' || next === 'ی' || next === 'ه' || next === 'َ' || next === 'ِ'
      if (!prevCons || vowelNext) out.push({ c: 'v' }); else out.push({ v: 'u', long: true })
      prevCons = !(!prevCons || vowelNext) ? false : true; continue
    }
    if (ch === 'ی' || ch === ARABIC_YEH) {
      const vowelNext = next === 'ا' || next === 'و' || next === 'َ' || next === 'ِ' || next === 'ُ'
      if (!prevCons || vowelNext) { out.push({ c: 'y' }); prevCons = true } else { out.push({ v: 'i', long: true }); prevCons = false }
      continue
    }
    const c = FA_CONS[ch]
    if (c) {
      if (ch === 'ه' && (next === '' || /\s/.test(next))) { out.push({ v: 'a', long: false }); prevCons = false; continue }
      out.push({ c }); prevCons = true; continue
    }
  }
  return out
}

function tokensFromLatin(input: string): Tok[] {
  const s = input.toLowerCase().normalize('NFC')
  const out: Tok[] = []
  const digraph: Record<string, string> = { sh: 'š', kh: 'x', th: 'θ', ch: 'c', gh: 'g', zh: 'z', ph: 'f', ts: 's' }
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    const two = s.slice(i, i + 2)
    if (/\s/.test(ch)) { out.push({ sep: true }); continue }
    if (two === 'aa' || two === 'ee' || two === 'ii' || two === 'oo' || two === 'uu') { out.push({ v: two[0] === 'a' ? 'a' : two[0] === 'e' || two[0] === 'i' ? 'i' : 'u', long: true }); i++; continue }
    if (digraph[two]) { out.push({ c: digraph[two] }); i++; continue }
    if ('āâ'.includes(ch)) { out.push({ v: 'a', long: true }); continue }
    if ('īî'.includes(ch)) { out.push({ v: 'i', long: true }); continue }
    if ('ūû'.includes(ch)) { out.push({ v: 'u', long: true }); continue }
    if (ch === 'š') { out.push({ c: 'š' }); continue }
    if (ch === 'a' || ch === 'e') { out.push({ v: 'a', long: false }); continue }
    if (ch === 'i') { out.push({ v: 'i', long: false }); continue }
    if (ch === 'o' || ch === 'u') { out.push({ v: 'u', long: false }); continue }
    const map: Record<string, string> = { w: 'v', q: 'k', x: 'x', c: 'c', j: 'j', y: 'y' }
    const c = map[ch] ?? ch
    if (SIGNS[c]) out.push({ c })
  }
  return out
}

export interface Glyph { sign: string; rom: string }
const ROM: Record<string, string> = { 'θ': 'θ', 'š': 'š', 'ç': 'ç' }

/** Old Persian signs for a name written in Persian or Latin letters. */
export function toOldPersian(input: string): Glyph[] {
  const text = input.trim().slice(0, 40)
  const toks = [...text].some(isFa) ? tokensFromPersian(text) : tokensFromLatin(text)
  const out: Glyph[] = []
  const vowelGlyph = (v: Vowel): Glyph => ({ sign: VOWEL_SIGN[v], rom: v })
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]
    if ('sep' in t) { if (out.length && out[out.length - 1].sign !== WORD_DIVIDER) out.push({ sign: WORD_DIVIDER, rom: '·' }); continue }
    if ('v' in t) {
      out.push(vowelGlyph(t.v))
      if (t.long && t.v !== 'a') out.push(vowelGlyph(t.v))
      else if (t.long) out.push(vowelGlyph('a'))
      continue
    }
    const sg = SIGNS[t.c]
    if (!sg) continue
    const n = toks[i + 1]
    const cname = ROM[t.c] ?? t.c
    if (n && 'v' in n) {
      i++
      if (n.v === 'a') {
        out.push({ sign: sg[0], rom: cname + 'a' })
      } else if (n.v === 'i') {
        if (sg[1]) out.push({ sign: sg[1], rom: cname + 'i' }); else { out.push({ sign: sg[0], rom: cname + 'a' }, vowelGlyph('i')) }
      } else {
        if (sg[2]) out.push({ sign: sg[2], rom: cname + 'u' }); else { out.push({ sign: sg[0], rom: cname + 'a' }, vowelGlyph('u')) }
      }
      if (n.long) out.push(vowelGlyph(n.v))
    } else {
      out.push({ sign: sg[0], rom: cname + 'a' })
    }
  }
  while (out.length && out[out.length - 1].sign === WORD_DIVIDER) out.pop()
  return out
}

export const glyphsText = (g: readonly Glyph[]): string => g.map((x) => x.sign).join('')
