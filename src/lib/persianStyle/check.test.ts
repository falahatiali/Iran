import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { checkRepo, fixRepo } from './check'

/** a throwaway repo with the real layout: config paths, a lexicon and an allowlist */
function fixture(files: Record<string, string>, allow: object[] = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'persian-style-'))
  const write = (rel: string, body: string) => { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), body) }
  write('src/data/style/lexicon.json', JSON.stringify({ entries: [{ use: 'تیسفون', avoid: ['طیسفون'], source: 't' }] }))
  write('src/data/style/allowlist.json', JSON.stringify({ entries: allow }))
  for (const [rel, body] of Object.entries(files)) write(rel, body)
  return dir
}

test('findings carry file, line and rule; an allowlist entry silences exactly its text, and a stale one is reported', () => {
  const dir = fixture({ 'src/a.ts': "export const a = ['در طیسفون', 'به می مست شد و می خواست']\n" }, [
    { file: 'src/a.ts', rule: 'zwnj-mi', text: 'می خواست', reason: 'wine' },
    { file: 'src/a.ts', rule: 'arabic-yeh-kaf', reason: 'nothing to allow' },
  ])
  const r = checkRepo(dir)
  assert.deepEqual(r.findings.map((f) => [f.file, f.line, f.rule]), [['src/a.ts', 1, 'lexicon']])
  assert.deepEqual(r.staleAllows.map((a) => a.rule), ['arabic-yeh-kaf'])
})

test('--fix rewrites literals in place, keeps the quote style and skips allowlisted rules and tests', () => {
  const dir = fixture({
    'src/a.ts': "const a = 'خانه\u200Cی کوروش در طیسفون، سال 1357'\nconst b = \"علي\"\n",
    'src/a.test.ts': "const t = 'علي'\n",
    'src/d.json': '{"t": "می شود"}\n',
  })
  fixRepo(dir)
  assert.equal(fs.readFileSync(path.join(dir, 'src/a.ts'), 'utf8'), "const a = 'خانهٔ کوروش در تیسفون، سال ۱۳۵۷'\nconst b = \"علی\"\n")
  assert.equal(fs.readFileSync(path.join(dir, 'src/a.test.ts'), 'utf8'), "const t = 'علي'\n")
  assert.equal(fs.readFileSync(path.join(dir, 'src/d.json'), 'utf8'), '{"t": "می\u200Cشود"}\n')
  assert.deepEqual(checkRepo(dir).findings, [])
})
