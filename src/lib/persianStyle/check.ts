/** Runs the Persian style rules over the repo's text sources; the CLI (scripts/check-persian.ts) and the CI test share it. */
import fs from 'node:fs'
import path from 'node:path'
import { STYLE_CONFIG } from './config'
import { extractUnits, type SpannedUnit } from './extract'
import { lexiconRule, type LexiconEntry } from './lexicon'
import { metaDescriptionProblem } from './meta'
import { MECHANICAL_RULES } from './rules'
import type { Finding, Rule, TextUnit } from './types'

export interface AllowEntry {
  file: string
  rule: string
  /** a substring of the offending text unit; omit to allow the rule for the whole file */
  text?: string
  reason: string
}

export interface Report {
  findings: (Finding & { file: string; line: number; key: string; text: string })[]
  /** allowlist entries that no longer match anything: delete them */
  staleAllows: AllowEntry[]
  filesScanned: number
}

export interface Checker {
  rules: readonly Rule[]
  check(unit: TextUnit): Finding[]
  /** the text with every fixable rule applied, except the rule ids in `skip` */
  fix(unit: TextUnit, skip?: ReadonlySet<string>): string
}

export function makeChecker(lexicon: readonly LexiconEntry[]): Checker {
  const lex = lexiconRule(lexicon)
  const rules = [...MECHANICAL_RULES, lex]
  const applies = (rule: Rule, unit: TextUnit) => rule !== lex || !isCitation(unit)
  return {
    rules,
    check(unit) {
      const found = rules.filter((r) => applies(r, unit)).flatMap((r) => r.check(unit.text, unit))
      if (unit.metaDescription && /[\u0600-\u06FF]/.test(unit.text)) {
        const problem = metaDescriptionProblem(unit.text)
        if (problem) found.push({ rule: 'meta-description', index: 0, match: unit.text, message: `meta description ${problem}` })
      }
      return found.sort((a, b) => a.index - b.index)
    },
    fix(unit, skip) {
      let text = unit.text
      for (const r of rules) if (r.fix && applies(r, unit) && !skip?.has(r.id)) text = r.fix(text)
      return text
    },
  }
}

function isCitation(unit: TextUnit): boolean {
  return STYLE_CONFIG.lexiconExemptFiles.some((re) => re.test(unit.file)) || unit.key.split('.').some((k) => STYLE_CONFIG.citationKeys.has(k))
}

export function listSourceFiles(repo: string): string[] {
  const out: string[] = []
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(path.join(repo, dir), { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`
      if (e.isDirectory()) walk(rel)
      else if (STYLE_CONFIG.extensions.some((x) => e.name.endsWith(x)) && !STYLE_CONFIG.exclude.some((re) => re.test(rel))) out.push(rel)
    }
  }
  for (const r of STYLE_CONFIG.roots) if (fs.existsSync(path.join(repo, r))) walk(r)
  return out.sort()
}

export function loadUnits(repo: string, file: string): SpannedUnit[] {
  return extractUnits(file, fs.readFileSync(path.join(repo, file), 'utf8'), STYLE_CONFIG)
}

const readJson = <T>(repo: string, rel: string): T => JSON.parse(fs.readFileSync(path.join(repo, rel), 'utf8')) as T

export function checkRepo(repo: string): Report {
  const checker = makeChecker(readJson<{ entries: LexiconEntry[] }>(repo, STYLE_CONFIG.lexiconPath).entries)
  const allows = readJson<{ entries: AllowEntry[] }>(repo, STYLE_CONFIG.allowlistPath).entries
  const used = new Set<AllowEntry>()
  const files = listSourceFiles(repo)
  const findings: Report['findings'] = []
  for (const file of files) {
    for (const unit of loadUnits(repo, file)) {
      for (const f of checker.check(unit)) {
        const allow = allows.find((a) => a.file === file && a.rule === f.rule && (a.text === undefined || unit.text.includes(a.text)))
        if (allow) { used.add(allow); continue }
        findings.push({ ...f, file, line: unit.line, key: unit.key, text: unit.text })
      }
    }
  }
  return { findings, staleAllows: allows.filter((a) => !used.has(a)), filesScanned: files.length }
}

/** Rewrites every fixable unit in place and returns how many units changed per file. `only` limits the rules applied. */
export function fixRepo(repo: string, only?: ReadonlySet<string>): Map<string, number> {
  const checker = makeChecker(readJson<{ entries: LexiconEntry[] }>(repo, STYLE_CONFIG.lexiconPath).entries)
  const allows = readJson<{ entries: AllowEntry[] }>(repo, STYLE_CONFIG.allowlistPath).entries
  const notOnly = new Set(only ? checker.rules.map((r) => r.id).filter((id) => !only.has(id)) : [])
  const changed = new Map<string, number>()
  for (const file of listSourceFiles(repo)) {
    const abs = path.join(repo, file)
    let source = fs.readFileSync(abs, 'utf8')
    let n = 0
    for (const u of loadUnits(repo, file).reverse()) {
      const skip = new Set([...notOnly, ...allows.filter((a) => a.file === file && (a.text === undefined || u.text.includes(a.text))).map((a) => a.rule)])
      const next = checker.fix(u, skip)
      if (next === u.text) continue
      source = source.slice(0, u.start) + encode(next, u, source.slice(u.start, u.end)) + source.slice(u.end)
      n++
    }
    if (n) { fs.writeFileSync(abs, source); changed.set(file, n) }
  }
  return changed
}

/** Serialises fixed text back into the literal, keeping the raw form when it had no escapes. */
function encode(text: string, unit: SpannedUnit, raw: string): string {
  if (!raw.includes('\\') && (unit.quote === '' || !raw.includes('\n') || unit.quote === '`')) return unit.quote === '' ? text : text.replaceAll(unit.quote, `\\${unit.quote}`)
  const q = unit.quote || '"'
  let s = text.replace(/\\/g, '\\\\').replaceAll(q, `\\${q}`)
  if (q !== '`') s = s.replace(/\n/g, '\\n')
  if (q === '`') s = s.replace(/\$\{/g, '\\${')
  return s
}
