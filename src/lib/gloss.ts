/* «واژه‌نما»: finds the hard words of the site's glossary inside a paragraph, once each per page, so a tap can show the meaning. */
export interface GlossTerm { term: string; meaning: string; slug: string }
export type GlossPart = string | { text: string; term: GlossTerm }

const LETTER = /[ء-یەA-Za-z0-9]/

/** Terms sorted longest first; one letter or two is too short to match safely. */
export function prepareTerms(words: readonly GlossTerm[]): GlossTerm[] {
  return words.filter((w) => w.term.length >= 3).sort((a, b) => b.term.length - a.term.length)
}

/** Splits a paragraph into plain pieces and glossary hits. A term matches only as a whole word; `seen` keeps each term to its first use. */
export function glossParagraph(text: string, terms: readonly GlossTerm[], seen: Set<string>): GlossPart[] {
  const hits: { from: number; to: number; term: GlossTerm }[] = []
  for (const t of terms) {
    if (seen.has(t.slug)) continue
    let from = text.indexOf(t.term)
    while (from !== -1) {
      const to = from + t.term.length
      const before = from === 0 ? '' : text[from - 1]
      const after = to >= text.length ? '' : text[to]
      const clash = hits.some((h) => from < h.to && to > h.from)
      if (!clash && !LETTER.test(before) && !LETTER.test(after)) { hits.push({ from, to, term: t }); seen.add(t.slug); break }
      from = text.indexOf(t.term, from + 1)
    }
  }
  hits.sort((a, b) => a.from - b.from)
  const parts: GlossPart[] = []
  let at = 0
  for (const h of hits) {
    if (h.from > at) parts.push(text.slice(at, h.from))
    parts.push({ text: text.slice(h.from, h.to), term: h.term })
    at = h.to
  }
  if (at < text.length) parts.push(text.slice(at))
  return parts.length ? parts : [text]
}
