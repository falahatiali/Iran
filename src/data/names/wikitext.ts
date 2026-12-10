/* A small reader for the wikitext of English Wiktionary entries (scripts/names.ts). Pure: no I/O, so every rule is
 * unit-tested (./names.test.ts). Only what the names dataset needs: the Persian section, its templates, and a
 * readable plain-text rendering used to check that a meaning really is in the source. */

export interface Template {
  name: string
  /** positional parameters, 1-based in wikitext; index 0 here is parameter 1 */
  pos: string[]
  named: Record<string, string>
}

/** one `==Language==` section, up to the next language */
export function languageSection(wikitext: string, language: string): string | null {
  const head = language.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = new RegExp(`^==${head}==[ \\t]*$([\\s\\S]*?)(?=^==[^=][^\\n]*==[ \\t]*$|(?![\\s\\S]))`, 'm').exec(wikitext)
  return m ? m[1] : null
}

export const persianSection = (wikitext: string) => languageSection(wikitext, 'Persian')

/** the transcription in an entry's headword line (`{{head|peo|proper noun|ts=Xšayāršā}}`) */
export function headTranscription(section: string): string | undefined {
  const t = topTemplates(section).find((x) => x.name === 'head' || /^[a-z]{2,3}-(proper noun|noun|adj)/.test(x.name))
  return t ? (t.named.ts || t.named.tr || undefined) : undefined
}

/** the bodies of every sub-section whose heading starts with `title` (e.g. «Etymology», «Etymology 1») */
export function subsections(section: string, title: string): string[] {
  const out: string[] = []
  const re = /^(={3,})\s*([^=\n]+?)\s*\1[ \t]*$/gm
  const heads = [...section.matchAll(re)]
  heads.forEach((h, i) => {
    if (!h[2].startsWith(title)) return
    const start = h.index! + h[0].length
    // a sub-section ends at the next heading of the same or a higher level
    const next = heads.slice(i + 1).find((x) => x[1].length <= h[1].length)
    out.push(section.slice(start, next ? next.index : undefined).trim())
  })
  return out
}

/** splits on `sep` at nesting depth zero of {{…}} and [[…]] */
function splitTop(s: string, sep: string): string[] {
  const parts: string[] = []
  let depth = 0
  let cur = ''
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2)
    if (two === '{{' || two === '[[') { depth++; cur += two; i++; continue }
    if ((two === '}}' || two === ']]') && depth > 0) { depth--; cur += two; i++; continue }
    if (depth === 0 && s[i] === sep) { parts.push(cur); cur = ''; continue }
    cur += s[i]
  }
  parts.push(cur)
  return parts
}

export function parseTemplate(inner: string): Template {
  const [name, ...params] = splitTop(inner, '|')
  const pos: string[] = []
  const named: Record<string, string> = {}
  for (const p of params) {
    const eq = /^\s*([a-z][a-z0-9_-]*)\s*=([\s\S]*)$/i.exec(p)
    if (eq && !p.trimStart().startsWith('{{')) named[eq[1]] = eq[2].trim()
    else pos.push(p.trim())
  }
  return { name: name.trim(), pos, named }
}

/** the templates at the top level of `text`, in order, each with its source span */
export function topTemplates(text: string): (Template & { start: number; end: number })[] {
  const out: (Template & { start: number; end: number })[] = []
  let depth = 0
  let start = -1
  for (let i = 0; i < text.length - 1; i++) {
    const two = text.slice(i, i + 2)
    if (two === '{{') { if (depth === 0) start = i; depth++; i++; continue }
    if (two === '}}' && depth > 0) {
      depth--
      i++
      if (depth === 0) out.push({ ...parseTemplate(text.slice(start + 2, i - 1)), start, end: i + 1 })
    }
  }
  return out
}

const OLD_PERSIAN = /^[\u{103A0}-\u{103DF}]+$/u
const INSCRIPTIONAL_PAHLAVI = /^[\u{10B60}-\u{10B7F}\s]+$/u
export const isCuneiform = (s: string) => OLD_PERSIAN.test(s)
export const isInscriptionalPahlavi = (s: string) => INSCRIPTIONAL_PAHLAVI.test(s.trim()) && s.trim().length > 0

/** etymology templates whose second parameter is the source language and third the term */
const CHAIN = new Set(['inh', 'inh+', 'der', 'der+', 'uder', 'bor', 'bor+', 'lbor', 'lbor+', 'learned borrowing', 'ubor', 'slbor'])
/** link templates whose first parameter is the language */
const LINK = new Set(['m', 'm+', 'l', 'cog', 'noncog', 'ncog'])

export interface ChainStep { lang: string; term: string; tr?: string; ts?: string; gloss?: string }

/** inline modifiers of newer templates, e.g. `سیاووش<tr:…>` */
const stripInline = (s: string) => s.replace(/<[^<>]*(?:<[^<>]*>[^<>]*)*>/g, '').trim()
/** the `<key:value>` modifiers of one inline term, e.g. `{ t: 'river' }` */
function inlineMods(raw: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of raw.matchAll(/<(\w+):([^<>]*)>/g)) out[m[1]] = m[2]
  return out
}
const glossOf = (t: Template, at: number) => t.named.t || t.named.gloss || t.named.lit || t.pos[at] || undefined

/** the ancestors the etymology names directly, in order, one per language */
export function chainOf(etymology: string): ChainStep[] {
  const steps: ChainStep[] = []
  for (const t of topTemplates(etymology)) {
    if (!CHAIN.has(t.name) || t.pos[0] !== 'fa') continue
    const lang = t.pos[1]
    if (!lang || steps.some((s) => s.lang === lang)) continue
    steps.push({ lang, term: stripInline(t.pos[2] ?? ''), tr: t.named.tr || undefined, ts: t.named.ts || undefined, gloss: plain(glossOf(t, 4) ?? '') || undefined })
  }
  return steps
}

/** the Persian spellings in `{{alt|fa|…}}` */
export function altForms(section: string): string[] {
  return topTemplates(section)
    .filter((t) => t.name === 'alt' && t.pos[0] === 'fa')
    .flatMap((t) => t.pos.slice(1).map(stripInline))
    .filter((s) => /^[\u0600-\u06FF\u200c]+$/.test(s))
}

export interface GivenName { gender?: 'male' | 'female' | 'unisex'; xlit: string[]; /** the language the source says the name came from */ from?: string }

/** `{{given name|fa|male|xlit=…}}` in the definitions, or null when the entry is not a given name */
export function givenName(section: string): GivenName | null {
  const defs = section.split('\n').filter((l) => /^#\s/.test(l)).join('\n')
  const t = topTemplates(defs).find((x) => x.name === 'given name' && x.pos[0] === 'fa')
  if (!t) return null
  const g = t.pos[1]
  const gender = g === 'male' || g === 'female' || g === 'unisex' ? g : undefined
  const xlit = (t.named.xlit ?? '').split(',').map((s) => s.replace(/^w:/, '').trim()).filter(Boolean)
  return { gender, xlit, ...(t.named.from ? { from: t.named.from } : {}) }
}

/** the definition lines (`# …`), as plain text */
export function definitions(section: string): string[] {
  return section.split('\n').filter((l) => /^#\s/.test(l)).map((l) => plain(l.slice(1))).filter(Boolean)
}

/** external links in the text (`[https://… title]`), e.g. an Encyclopaedia Iranica article cited in a `<ref>` */
export function externalLinks(text: string): { url: string; title: string }[] {
  return [...text.matchAll(/\[(https?:\/\/[^\s\]]+)\s+([^\]]+)\]/g)].map((m) => ({ url: m[1], title: plain(m[2]).replace(/^["“]|["”]$/g, '') }))
}

/** a readable rendering: terms with their transliteration and gloss, links as their text; other templates dropped */
export function plain(text: string): string {
  let s = text.replace(/<ref[^>]*\/>/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '').replace(/<!--[\s\S]*?-->/g, '')
  const parts: string[] = []
  let last = 0
  for (const t of topTemplates(s)) {
    parts.push(s.slice(last, t.start))
    parts.push(renderTemplate(t))
    last = t.end
  }
  parts.push(s.slice(last))
  s = parts.join('')
  s = s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'''?/g, '')
  return s.replace(/\s+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim()
}

function renderTemplate(t: Template): string {
  const term = (raw: string | undefined, tmpl: Template, glossAt: number) => {
    const word = stripInline(raw ?? '')
    const tr = [tmpl.named.ts, tmpl.named.tr].find((x) => x && !x.includes('{{'))
    const g = glossOf(tmpl, glossAt)
    return [word, tr && tr !== word ? `(${tr})` : '', g ? `“${plain(g)}”` : ''].filter(Boolean).join(' ')
  }
  if (CHAIN.has(t.name)) return term(t.pos[2], t, 4)
  if (LINK.has(t.name)) return term(t.pos[1], t, 3)
  if (t.name === 'w' || t.name === 'pedia') return plain(t.pos[1] || t.pos[0] || '')
  if (t.name === 'gl' || t.name === 'gloss') return `(${plain(t.pos[0] ?? '')})`
  if (t.name === 'compound' || t.name === 'af' || t.name === 'affix') {
    const pieces = t.pos.slice(1).map((p) => term(p, { name: '', pos: [], named: inlineMods(p) }, 99))
    return [pieces.join(' + '), t.named.lit ? `“${t.named.lit}”` : ''].filter(Boolean).join(' ')
  }
  if (t.name === 'n-g' || t.name === 'ng' || t.name === 'non-gloss definition') return plain(t.pos[0] ?? '')
  return ''
}
