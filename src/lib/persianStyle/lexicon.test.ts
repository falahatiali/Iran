import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { lexiconRule, type LexiconEntry } from './lexicon'

const rule = lexiconRule([{ use: 'تیسفون', avoid: ['طیسفون'], source: 't' }, { use: 'به‌عنوان', avoid: ['بعنوان', 'به عنوان'], source: 't' }])

test('a listed variant is flagged and rewritten as whole words only', () => {
  assert.equal(rule.fix!('در طیسفون و بعنوان پایتخت'), 'در تیسفون و به‌عنوان پایتخت')
  assert.deepEqual(rule.check('طیسفونی‌ها').map((f) => f.match), [])
})

test('a «…» quotation keeps the spelling of what it quotes', () => {
  const quoted = 'اصل شانزدهم: «ضبط اموال بعنوان مجازات ممنوعست» و بعنوان نمونه'
  assert.equal(rule.fix!(quoted), 'اصل شانزدهم: «ضبط اموال بعنوان مجازات ممنوعست» و به‌عنوان نمونه')
})

test('the site lexicon is well formed: every entry has a source and no variant is listed twice or is itself preferred', () => {
  const file = path.resolve(import.meta.dirname, '../../data/style/lexicon.json')
  const { entries } = JSON.parse(fs.readFileSync(file, 'utf8')) as { entries: LexiconEntry[] }
  const avoid = entries.flatMap((e) => e.avoid)
  assert.equal(new Set(avoid).size, avoid.length)
  for (const e of entries) {
    assert.ok(e.source.trim(), e.use)
    assert.ok(e.avoid.length, e.use)
    assert.ok(!avoid.includes(e.use), e.use)
  }
})

test('docs/STYLE_GUIDE.md lists every lexicon entry, so the guide and the check never drift apart', () => {
  const root = path.resolve(import.meta.dirname, '../../..')
  const { entries } = JSON.parse(fs.readFileSync(path.join(root, 'src/data/style/lexicon.json'), 'utf8')) as { entries: LexiconEntry[] }
  const guide = fs.readFileSync(path.join(root, 'docs/STYLE_GUIDE.md'), 'utf8')
  assert.deepEqual(entries.filter((e) => !guide.includes(`| ${e.use} | ${e.avoid.join('، ')} |`)).map((e) => e.use), [])
})
