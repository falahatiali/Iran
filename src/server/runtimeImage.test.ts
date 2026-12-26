/* The runtime stage of the Dockerfile copies only some folders (the server itself is the built .output bundle). The
 * startup command runs scripts/db.ts with tsx on those copied sources, so every file they import must be copied too,
 * or the container dies at start ("Cannot find module"), which the tests on the full tree cannot see. This reads the
 * Dockerfile's COPY lines and follows the relative imports of what runs there. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

const root = path.resolve(import.meta.dirname, '../..')
const rel = (p: string) => path.relative(root, p).split(path.sep).join('/')

function runtimeStage(): string {
  const docker = fs.readFileSync(path.join(root, 'Dockerfile'), 'utf8')
  const i = docker.indexOf('AS runtime')
  assert.ok(i > 0, 'the Dockerfile has a runtime stage')
  return docker.slice(i)
}

/** the source paths the runtime stage copies from the build context (not from the build stage) */
export function copiedPaths(stage: string): string[] {
  const out: string[] = []
  for (const line of stage.split('\n')) {
    const m = /^COPY\s+(?:--chown=\S+\s+)?(?!--from)(\S+)\s+\S+/.exec(line.trim())
    if (m) out.push(m[1]!.replace(/^\.\//, '').replace(/\/$/, ''))
  }
  return out
}

const covered = (file: string, copied: string[]) => copied.some((c) => file === c || file.startsWith(`${c}/`))

function resolveImport(from: string, spec: string): string | null {
  const base = path.resolve(path.dirname(from), spec)
  for (const cand of [base, `${base}.ts`, `${base}.tsx`, `${base}.mts`, `${base}.js`, path.join(base, 'index.ts')]) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) return cand
  }
  return null
}

function importsOf(file: string): string[] {
  const src = fs.readFileSync(file, 'utf8')
  const specs = new Set<string>()
  for (const m of src.matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)) specs.add(m[1]!)
  return [...specs]
}

test('runtime image: every source file the copied folders import is itself copied', () => {
  const copied = copiedPaths(runtimeStage())
  assert.ok(copied.includes('src/server/db') && copied.includes('scripts'), 'the copy list is read correctly')
  // what runs from the copied sources: the startup command (migrate, seed) and the operator scripts of docs/database.md
  const entries = ['scripts/db.ts', 'scripts/db-transfer.ts', 'scripts/backup.ts'].filter((f) => fs.existsSync(path.join(root, f)))
  const queue = entries.map((f) => path.join(root, f))
  const seen = new Set<string>()
  const missing: string[] = []
  while (queue.length) {
    const file = queue.pop()!
    if (seen.has(file)) continue
    seen.add(file)
    for (const spec of importsOf(file)) {
      const target = resolveImport(file, spec)
      if (!target) continue // a data file or a type-only path: nothing to start from
      if (!/\.(ts|tsx|mts|js)$/.test(target)) continue
      if (!covered(rel(target), copied)) missing.push(`${rel(file)} imports ${rel(target)}`)
      else queue.push(target)
    }
  }
  assert.deepEqual([...new Set(missing)], [], 'the Dockerfile runtime stage must COPY these')
})
