/** A run of user-visible text found in a source file: a string literal, a template chunk, JSX text or a JSON string. */
export interface TextUnit {
  file: string
  /** 1-based line of the unit's first character */
  line: number
  /** the text as the reader sees it (escapes resolved) */
  text: string
  /** property path or nearest property name, e.g. "notes.1480:1.meaning" or "description" */
  key: string
  /** true when the unit is the description passed to seo(), i.e. a page's meta description */
  metaDescription?: boolean
}

export interface Finding {
  rule: string
  /** offset into TextUnit.text */
  index: number
  /** the offending text */
  match: string
  /** what the text should become, when the rule can tell */
  suggestion?: string
  message: string
}

export interface Rule {
  id: string
  /** one line, Persian, shown in the style guide and in reports */
  summary: string
  check(text: string, unit?: TextUnit): Finding[]
  /** a meaning-preserving rewrite of the whole text; rules that cannot fix safely omit it */
  fix?(text: string): string
}
