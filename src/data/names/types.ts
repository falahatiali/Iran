/* «نام تو در تاریخ»: one Iranian given name, as its sources state it. Built by scripts/names.ts; nothing here is
 * written without a source the reader can open. */

export type NameGender = 'male' | 'female' | 'unisex'

/** one step of the name's history, e.g. Middle Persian *Siyāwaxš* ← Old Persian *\*Θyāvaršā* */
export interface EtymonStep {
  /** Wiktionary language code, e.g. `pal`, `peo`, `ae` */
  lang: string
  /** the form as the source writes it, in its own script or in transliteration; reconstructed forms start with `*` */
  form: string
  /** transliteration or transcription, when the source gives one */
  tr?: string
  /** the source's own gloss, verbatim (English) */
  gloss?: string
}

/** an attested form in an ancient script, copied from the source with its transliteration */
export interface ScriptForm {
  text: string
  tr?: string
  /** the source that states this form */
  source: string
}

export interface NameSource {
  /** e.g. «ویکی‌واژه (انگلیسی)» */
  label: string
  url: string
  /** licence of the text we drew on, when it is a wiki */
  license?: string
}

/** the first couplet of the Shahnameh (Ganjoor's text) that has the name in it */
export interface ShahnamehHit {
  /** Ganjoor's section, e.g. «داستان سیاوش» */
  story: string
  /** the part of that section, e.g. «بخش ۳»; empty for a section of one part */
  part: string
  /** Ganjoor's text, verbatim; kept in ./text/shahnameh-verses.json and joined on read (see ./index.ts) */
  verse?: [string, string]
  /** the couplet on Ganjoor */
  url: string
}

export interface ShahnamehPresence {
  first: ShahnamehHit
  /** couplets of the whole Shahnameh (or of `story` only, when the search was limited to it) with the name */
  couplets: number
  /** set when only one section was searched, because the name is also a common word */
  within?: string
}

export interface NameEntry {
  slug: string
  /** the name as the site writes it */
  name: string
  /** common Latin spellings, the first one used in URLs and cards */
  latin: string[]
  gender?: NameGender
  /** other Persian spellings that lead here */
  variants: string[]
  /** a short Persian rendering of the source's gloss; absent when the source gives no meaning */
  meaning?: string
  /** the source's own words the meaning renders (English, verbatim) */
  meaningBasis?: string
  /** «معنای ریشه» unknown or disputed in the source */
  meaningNote?: string
  /** oldest last: Persian ← Middle Persian ← Old Persian … */
  etymology: EtymonStep[]
  /** Old Persian cuneiform, only as the source attests it */
  cuneiform?: ScriptForm
  /** Inscriptional Pahlavi, only as the source writes it */
  pahlavi?: ScriptForm
  shahnameh?: ShahnamehPresence
  sources: NameSource[]
}
