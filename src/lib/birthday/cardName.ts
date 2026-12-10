/* The optional name on a share card (?n=). It comes from a link anyone can craft, so it is cut down to what a name
 * is: letters of the Persian (Arabic-script) or Latin alphabets, their marks, the zero-width non-joiner and single
 * spaces. Digits, punctuation, emoji, control and bidi-override characters are dropped; the Arabic yeh, alef maksura,
 * kaf and teh marbuta become the Persian ی ک ه. The card font draws only these two scripts, so nothing else could be shown anyway. */

export const NAME_MAX = 24
const ZWNJ = '\u200C'
const LETTER = /^[\p{L}\p{M}]$/u
const SCRIPT = /^[\p{Script=Arabic}\p{Script=Latin}\p{Script=Inherited}]$/u
const PERSIAN: Record<string, string> = { '\u064A': 'ی', '\u0649': 'ی', '\u0643': 'ک', '\u0629': 'ه' }

export function cleanName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  let out = ''
  for (const ch of raw.normalize('NFC')) {
    if (ch === ZWNJ) out += ZWNJ
    else if (LETTER.test(ch) && SCRIPT.test(ch)) out += PERSIAN[ch] ?? ch
    else if (/^\s$/u.test(ch)) out += ' '
    // anything else (digits, punctuation, emoji, controls, bidi marks, other scripts) is dropped
  }
  out = out.replace(/\u200C+/g, ZWNJ).replace(/ *\u200C */g, ZWNJ).replace(/ +/g, ' ')
    .replace(/^[\s\u200C]+|[\s\u200C]+$/g, '')
  const cut = Array.from(out).slice(0, NAME_MAX).join('').replace(/[\s\u200C]+$/g, '')
  return LETTER.test(Array.from(cut)[0] ?? '') ? cut : null
}
