/* Pure rules of scripts/names.ts: a curated entry and the texts of its sources → one dataset entry, or the reason it
 * is left out. No I/O, so each rule is unit-tested (./names.test.ts). The guiding rule: a meaning, a note, an ancient
 * form or a step of the etymology is kept only when its words are found in a source the reader can open. */
import { altForms, chainOf, headTranscription, languageSection, definitions, externalLinks, givenName, isCuneiform, isInscriptionalPahlavi, persianSection, plain, subsections, type ChainStep } from './wikitext'
import type { Curated } from './curation'
import type { EtymonStep, NameEntry, NameSource, ScriptForm, ShahnamehPresence } from './types'

/** a fetched page; `text` is wikitext for Wiktionary, plain text for Wikipedia */
export interface SourceDoc { title: string; text: string }

export interface SourceDocs {
  wiktionary?: SourceDoc
  wikipedia?: SourceDoc
  /** the Wiktionary entry of the Old Persian form in `cun` */
  cuneiform?: SourceDoc
}

export type BuildResult =
  | { ok: Omit<NameEntry, 'shahnameh'>; warnings: string[] }
  | { drop: string; warnings: string[] }

/** languages whose terms may be shown as steps of a name's history (Iranian, attested or reconstructed by the source) */
export const IRANIAN_LANGS = new Set(['pal', 'peo', 'ae', 'xpr', 'xme-old', 'ira-old', 'ira-mid', 'sog', 'xbc', 'mzn', 'sdh', 'ckb', 'fa-cls', 'kho'])
const OLD_IRANIAN = new Set(['peo', 'ae', 'ira-old', 'xme-old'])
/** given names Wiktionary says came from these are not Iranian names */
const FOREIGN_FROM = /^(arabic|hebrew|aramaic|greek|ancient greek|latin|english|french|turkish|ottoman turkish|syriac)$/i

const WIKTIONARY = 'ویکی‌واژه (انگلیسی)'
const WIKIPEDIA = 'ویکی‌پدیا (انگلیسی)'
const CC = 'CC BY-SA 4.0'

const oldPersianSection = (wikitext: string) => languageSection(wikitext, 'Old Persian')

const pageUrl = (host: string, title: string) => `https://${host}/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`

/** for finding a source's words: case, runs of space and the kinds of quotation mark do not matter */
export function normalizeForMatch(s: string): string {
  return s.toLowerCase().replace(/[“”«»„]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim()
}

const list = (x: string | string[] | undefined) => (x === undefined ? [] : Array.isArray(x) ? x : [x])

/** true when every one of `words` is in one of `texts` */
export function attested(words: string | string[] | undefined, texts: readonly string[]): boolean {
  const ws = list(words)
  if (!ws.length) return false
  const hay = texts.map(normalizeForMatch)
  return ws.every((w) => hay.some((h) => h.includes(normalizeForMatch(w))))
}

export function slugify(latin: string): string {
  return latin.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Wiktionary's steps worth showing: Iranian languages only, through the first Old Iranian one, at most three */
export function displaySteps(chain: readonly ChainStep[], limit?: number): EtymonStep[] {
  const out: EtymonStep[] = []
  for (const s of chain) {
    if (!IRANIAN_LANGS.has(s.lang)) break
    const term = s.term && s.term !== '-' ? s.term : ''
    const tr = s.ts ?? s.tr
    const form = term || tr || ''
    out.push({ lang: s.lang, form, ...(tr && tr !== form ? { tr } : {}), ...(s.gloss ? { gloss: s.gloss } : {}) })
    if (OLD_IRANIAN.has(s.lang)) break
  }
  return out.slice(0, limit ?? 3)
}

export function buildEntry(c: Curated, docs: SourceDocs): BuildResult {
  const warnings: string[] = []
  const section = docs.wiktionary ? persianSection(docs.wiktionary.text) : null
  if (c.wk !== false && !section && !docs.wikipedia?.text) return { drop: 'ویکی‌واژه مدخل فارسی ندارد و منبع دیگری هم داده نشده است', warnings }
  const given = section ? givenName(section) : null
  if (given?.from && FOREIGN_FROM.test(given.from)) return { drop: `به گفتهٔ منبع، نامی برگرفته از ${given.from}`, warnings }

  const etymology = section ? subsections(section, 'Etymology').join('\n') : ''
  const oldPersian = docs.cuneiform ? oldPersianSection(docs.cuneiform.text) : null
  const texts = [
    ...(section ? [plain(etymology), definitions(section).join('\n'), section] : []),
    ...(docs.wikipedia?.text ? [docs.wikipedia.text] : []),
    ...(oldPersian ? [plain(oldPersian), oldPersian] : []),
  ]

  const latin = c.lat ?? given?.xlit ?? []
  if (!latin.length) return { drop: 'منبع املای لاتین نام را نمی‌دهد و در فهرست ما هم نیامده است', warnings }

  let meaning: string | undefined
  if (c.m) {
    if (attested(c.b, texts)) meaning = c.m
    else warnings.push(`meaning dropped: basis not in source: ${list(c.b).join(' | ')}`)
  }
  let note: string | undefined
  if (c.note) {
    if (attested(c.nb, texts)) note = c.note
    else warnings.push(`note dropped: basis not in source: ${list(c.nb).join(' | ')}`)
  }

  const steps: EtymonStep[] = section ? displaySteps(chainOf(etymology), c.steps) : []
  for (const [lang, form, tr] of c.origin ?? []) {
    if (steps.some((s) => s.lang === lang)) continue
    if (attested(form, texts)) steps.push({ lang, form, ...(tr ? { tr } : {}) })
    else warnings.push(`origin step dropped: ${lang} ${form}`)
  }

  let cuneiform: ScriptForm | undefined
  if (c.cun) {
    const [text, fallbackTr] = c.cun
    if (!isCuneiform(text)) warnings.push(`not Old Persian cuneiform: ${text}`)
    else if (docs.cuneiform && oldPersian) {
      cuneiform = { text, tr: headTranscription(oldPersian) ?? fallbackTr, source: pageUrl('en.wiktionary.org', docs.cuneiform.title) }
    } else warnings.push(`cuneiform dropped: no Old Persian entry for ${text}`)
  }

  let pahlavi: ScriptForm | undefined
  if (c.pah) {
    const where = [docs.wiktionary && { doc: docs.wiktionary, host: 'en.wiktionary.org' }, docs.wikipedia && { doc: docs.wikipedia, host: 'en.wikipedia.org' }]
      .find((x) => x && x.doc.text.includes(c.pah!))
    if (!isInscriptionalPahlavi(c.pah)) warnings.push(`not Inscriptional Pahlavi: ${c.pah}`)
    else if (where) pahlavi = { text: c.pah, source: pageUrl(where.host, where.doc.title) }
    else warnings.push(`pahlavi dropped: not in source: ${c.pah}`)
  }

  if (!meaning && !note && !steps.length && !cuneiform) return { drop: 'منبع نه معنایی برای این نام می‌دهد و نه ریشه‌ای', warnings }

  const sources: NameSource[] = []
  if (section && docs.wiktionary) sources.push({ label: WIKTIONARY, url: `${pageUrl('en.wiktionary.org', docs.wiktionary.title)}#Persian`, license: CC })
  if (docs.wikipedia?.text) sources.push({ label: WIKIPEDIA, url: pageUrl('en.wikipedia.org', docs.wikipedia.title), license: CC })
  for (const l of externalLinks(etymology)) if (!sources.some((s) => s.url === l.url)) sources.push({ label: l.title, url: l.url })
  if (cuneiform) sources.push({ label: 'ویکی‌واژه: مدخل پارسی باستان', url: cuneiform.source, license: CC })

  const variants = [...new Set([...(c.v ?? []), ...(section ? altForms(section) : [])])].filter((v) => v !== c.n)
  return {
    ok: {
      slug: slugify(latin[0]),
      name: c.n,
      latin,
      ...(c.g ?? given?.gender ? { gender: c.g ?? given?.gender } : {}),
      variants,
      ...(meaning ? { meaning, meaningBasis: list(c.b).join(' … ') } : {}),
      ...(note ? { meaningNote: note } : {}),
      etymology: steps,
      ...(cuneiform ? { cuneiform } : {}),
      ...(pahlavi ? { pahlavi } : {}),
      sources,
    },
    warnings,
  }
}

/* ── the Shahnameh, as Ganjoor publishes it */

export interface ShahPoem {
  /** Ganjoor's section slug and title, e.g. `siavosh`, «داستان سیاوش» */
  storySlug: string
  story: string
  /** «بخش ۳» */
  part: string
  url: string
  couplets: [string, string][]
}

const LETTER = '\\p{L}\\p{M}'
/** a name as a whole word: not part of a longer word (سیاوشگرد) */
export function wordPattern(forms: readonly string[]): RegExp {
  const alts = forms.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\u200c ]/g, '[\\u200c ]?'))
  return new RegExp(`(?:^|[^${LETTER}\\u200c])(?:${alts.join('|')})(?=$|[^${LETTER}\\u200c])`, 'u')
}

/** Arabic yeh and kaf, as some texts still have them */
export const persianLetters = (s: string) => s.replace(/[\u064A\u0649]/g, '\u06CC').replace(/\u0643/g, '\u06A9')

/** the first couplet with the name, and how many couplets have it; `within` limits the search to one section */
export function shahnamehPresence(forms: readonly string[], poems: readonly ShahPoem[], within?: string): ShahnamehPresence | undefined {
  const re = wordPattern(forms)
  let first: ShahnamehPresence['first'] | undefined
  let couplets = 0
  for (const p of poems) {
    if (within && p.storySlug !== within) continue
    p.couplets.forEach((c, i) => {
      if (!re.test(persianLetters(`${c[0]} ${c[1]}`))) return
      couplets++
      first ??= { story: p.story, part: p.part, verse: c, url: `${p.url}#bn${i + 1}` }
    })
  }
  if (!first) return undefined
  return { first, couplets, ...(within ? { within: first.story } : {}) }
}
