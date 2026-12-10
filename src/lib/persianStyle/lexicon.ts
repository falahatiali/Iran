/** One accepted spelling per word or name (src/data/style/lexicon.json): every listed variant is flagged and fixable,
 * except inside «…» quotations, which keep the spelling of what they quote. */
import { LETTER, MARK, ZWNJ } from './chars'
import type { Finding, Rule } from './types'

export interface LexiconEntry {
  use: string
  avoid: string[]
  /** why this spelling: the authority it follows */
  source: string
  note?: string
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export function lexiconRule(entries: readonly LexiconEntry[]): Rule {
  const preferred = new Map<string, string>()
  for (const e of entries) for (const a of e.avoid) preferred.set(a, e.use)
  const variants = [...preferred.keys()].sort((a, b) => b.length - a.length).map(escape)
  // whole words only: a variant inside a longer word is a different word
  const pattern = variants.length ? new RegExp(`(?<![${LETTER}${MARK}${ZWNJ}])(?:${variants.join('|')})(?![${LETTER}${MARK}])`, 'g') : null
  return {
    id: 'lexicon',
    summary: 'املای یکسان نام‌ها و واژه‌ها بر پایهٔ واژه‌نامهٔ سایت (src/data/style/lexicon.json)',
    check(text) {
      if (!pattern) return []
      const out: Finding[] = []
      const quoted = quotedSpans(text)
      for (const m of text.matchAll(pattern)) {
        if (inside(quoted, m.index)) continue
        const use = preferred.get(m[0])!
        out.push({ rule: 'lexicon', index: m.index, match: m[0], suggestion: use, message: `variant spelling «${m[0]}»; the site writes «${use}»` })
      }
      return out
    },
    fix(text) {
      if (!pattern) return text
      const quoted = quotedSpans(text)
      return text.replace(pattern, (m: string, at: number) => (inside(quoted, at) ? m : preferred.get(m)!))
    },
  }
}

/** «…» spans: a quotation keeps its source's spelling (the 1907 Constitution's «بعنوان» stays). */
function quotedSpans(text: string): [number, number][] {
  return [...text.matchAll(/«[^«»]*»/g)].map((m) => [m.index, m.index + m[0].length])
}
const inside = (spans: [number, number][], at: number) => spans.some(([a, b]) => at > a && at < b)
