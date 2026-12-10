/** Finds the user-visible text in TypeScript, TSX and JSON sources, with exact spans so a fixer can rewrite it in place. */
import ts from 'typescript'
import type { TextUnit } from './types'

export interface SpannedUnit extends TextUnit {
  /** offsets of the literal's content in the file (quotes excluded) */
  start: number
  end: number
  /** the literal's quote: ' " or ` (template chunk); '' for JSX text */
  quote: string
}

export interface ExtractOptions {
  /** property names whose whole subtree is quoted text (verse, verbatim quotations) and must not be touched */
  verbatimKeys: ReadonlySet<string>
  /** property names whose value is not prose at all */
  ignoredKeys: ReadonlySet<string>
}

export function extractUnits(file: string, source: string, opts: ExtractOptions): SpannedUnit[] {
  const isJson = file.endsWith('.json')
  const sf = isJson
    ? ts.parseJsonText(file, source)
    : ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const out: SpannedUnit[] = []
  const push = (text: string, start: number, end: number, quote: string, keys: string[], meta: boolean) => {
    if (!text.trim()) return
    out.push({ file, line: sf.getLineAndCharacterOfPosition(start).line + 1, text, start, end, quote, key: keys.join('.'), ...(meta ? { metaDescription: true } : {}) })
  }

  const visit = (node: ts.Node, keys: string[], meta: boolean) => {
    if (isIgnoredCode(node)) return
    let nextKeys = keys
    let nextMeta = meta
    if (ts.isPropertyAssignment(node) || ts.isJsxAttribute(node)) {
      const name = propName(node.name)
      if (name !== undefined) {
        if (opts.verbatimKeys.has(name) || opts.ignoredKeys.has(name)) return
        nextKeys = [...keys, name]
        // only a whole literal is the description; text inside a builder call (composeDescription …) is a part of one
        nextMeta = name === 'description' && !!node.initializer && isWholeLiteral(node.initializer) && isSeoArgument(node)
        // the key itself is not text: visit only the value
        if (node.initializer) visit(node.initializer, nextKeys, nextMeta)
        return
      }
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      if (isTypePosition(node) || isModuleSpecifier(node) || isElementKey(node)) return
      const start = node.getStart(sf) + 1
      push(node.text, start, node.getEnd() - 1, source[start - 1], nextKeys, nextMeta)
      return
    }
    if (ts.isTemplateExpression(node)) {
      const chunks = [node.head, ...node.templateSpans.map((s) => s.literal)]
      for (const c of chunks) {
        const start = c.getStart(sf) + 1
        const end = c.getEnd() - (ts.isTemplateTail(c) ? 1 : 2)
        push(c.text, start, end, '`', nextKeys, false)
      }
      node.templateSpans.forEach((s) => visit(s.expression, nextKeys, false))
      return
    }
    if (ts.isJsxText(node)) {
      // JSX text owns its leading white space, which getStart() would skip
      push(node.text, node.pos, node.getEnd(), '', nextKeys, false)
      return
    }
    ts.forEachChild(node, (c) => visit(c, nextKeys, nextMeta))
  }
  visit(sf, [], false)
  return out
}

function propName(n: ts.Node): string | undefined {
  if (ts.isIdentifier(n) || ts.isStringLiteral(n) || ts.isNumericLiteral(n) || ts.isPrivateIdentifier(n)) return n.text
  if (ts.isJsxNamespacedName(n)) return n.name.text
  return undefined
}

/** `description` inside the object literal passed to seo({...}) for an indexed page (a page that is always noindex is exempt: search engines never show its description). */
function isSeoArgument(prop: ts.Node): boolean {
  const obj = prop.parent
  const call = obj?.parent
  if (!call || !ts.isObjectLiteralExpression(obj) || !ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || call.expression.text !== 'seo') return false
  return !obj.properties.some((p) => ts.isPropertyAssignment(p) && propName(p.name) === 'noindex' && p.initializer.kind === ts.SyntaxKind.TrueKeyword)
}

const isWholeLiteral = (n: ts.Node) => ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)

/** Code that can hold Persian characters without being prose: regexes, and `new RegExp('…')`. */
function isIgnoredCode(node: ts.Node): boolean {
  if (ts.isRegularExpressionLiteral(node)) return true
  return ts.isNewExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'RegExp'
}

// JSON source files carry no parent links, and JSON has none of these positions anyway
const isTypePosition = (n: ts.Node) => !!n.parent && ts.isLiteralTypeNode(n.parent)
const isModuleSpecifier = (n: ts.Node) => !!n.parent && (ts.isImportDeclaration(n.parent) || ts.isExportDeclaration(n.parent) || ts.isExternalModuleReference(n.parent))
const isElementKey = (n: ts.Node) => !!n.parent && ts.isElementAccessExpression(n.parent) && n.parent.argumentExpression === n
