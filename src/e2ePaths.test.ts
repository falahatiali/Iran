/* e2e runs on GitHub's runner, not this box: specs must not write to host-absolute paths such as /workspace. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

test('e2e specs do not mkdir or screenshot into /workspace or other host-absolute paths', () => {
  const dir = path.resolve(import.meta.dirname, '../e2e')
  const offenders: string[] = []
  for (const name of fs.readdirSync(dir)) {
    if (!/\.[cm]?[jt]sx?$/.test(name)) continue
    const src = fs.readFileSync(path.join(dir, name), 'utf8')
    if (/['"`]\/workspace\//.test(src) || /(?:mkdirSync|screenshot)\([^)]*['"`]\//.test(src)) offenders.push(name)
  }
  assert.deepEqual(offenders, [], `e2e files write outside the repo: ${offenders.join(', ')}`)
})
