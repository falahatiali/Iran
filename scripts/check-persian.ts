/** Persian style check (docs/STYLE_GUIDE.md). `npm run check:persian` fails on any finding;
 * `-- --fix [rule,rule]` applies the meaning-preserving fixes in place; `-- --stats` prints counts per rule. */
import path from 'node:path'
import { checkRepo, fixRepo } from '../src/lib/persianStyle/check'

const repo = path.resolve(import.meta.dirname, '..')
const args = process.argv.slice(2)
const fixAt = args.indexOf('--fix')

if (fixAt >= 0) {
  const only = args[fixAt + 1] && !args[fixAt + 1].startsWith('--') ? new Set(args[fixAt + 1].split(',')) : undefined
  const changed = fixRepo(repo, only)
  const total = [...changed.values()].reduce((a, b) => a + b, 0)
  console.log(`fixed ${total} text units in ${changed.size} files`)
}

const report = checkRepo(repo)
const byRule = new Map<string, number>()
for (const f of report.findings) byRule.set(f.rule, (byRule.get(f.rule) ?? 0) + 1)

if (args.includes('--stats')) {
  for (const [rule, n] of [...byRule].sort((a, b) => b[1] - a[1])) console.log(`${String(n).padStart(6)}  ${rule}`)
} else {
  for (const f of report.findings) {
    const ctx = f.text.slice(Math.max(0, f.index - 25), f.index + f.match.length + 25).replace(/\s+/g, ' ')
    console.log(`${f.file}:${f.line} [${f.rule}] ${f.message}${f.suggestion !== undefined ? ` → «${f.suggestion}»` : ''}\n    …${ctx}…`)
  }
}
for (const a of report.staleAllows) console.log(`stale allowlist entry (matches nothing; delete it): ${a.file} [${a.rule}] ${a.text ?? ''}`)

const failed = report.findings.length + report.staleAllows.length
console.log(`\nPersian style: ${report.filesScanned} files, ${report.findings.length} findings, ${report.staleAllows.length} stale allowlist entries`)
process.exit(failed ? 1 : 0)
