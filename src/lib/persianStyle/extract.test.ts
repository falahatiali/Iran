import assert from 'node:assert/strict'
import { test } from 'node:test'
import { extractUnits } from './extract'

const opts = { verbatimKeys: new Set(['verses']), ignoredKeys: new Set(['keywords']) }
const texts = (file: string, src: string) => extractUnits(file, src, opts).map((u) => u.text)

test('strings, template chunks and JSX text are units; imports, types, regexes and keys are not', () => {
  const src = `import x from './a'
type T = 'نوع'
const re = /ي/g
const r2 = new RegExp('ك')
const o = { 'کلید': 'مقدار', t: \`سال \${n} پ.م.\` }
const el = <p title="عنوان">متن</p>`
  assert.deepEqual(texts('a.tsx', src), ['مقدار', 'سال ', ' پ.م.', 'عنوان', 'متن'])
})

test('verbatim and ignored keys are skipped with their whole subtree', () => {
  assert.deepEqual(texts('a.ts', `const s = { title: 'سیاوش', verses: [['بیت یک', 'مصراع']], keywords: 'تمدن های' }`), ['سیاوش'])
})

test('JSON strings carry their property path and exact spans', () => {
  const src = '{"notes": {"1:1": {"meaning": "معنی \\"بیت\\""}}}'
  const [u] = extractUnits('a.json', src, opts)
  assert.equal(u.key, 'notes.1:1.meaning')
  assert.equal(u.text, 'معنی "بیت"')
  assert.equal(src.slice(u.start, u.end), 'معنی \\"بیت\\"')
})

test('the description given to seo() is marked as a meta description', () => {
  const [u, v] = extractUnits('r.tsx', `seo({ title: 'عنوان', description: 'شرح صفحه' }); const x = { description: 'جای دیگر' }`, opts).filter((x) => x.key === 'description')
  assert.equal(u.metaDescription, true)
  assert.equal(v.metaDescription, undefined)
  const [admin] = extractUnits('r.tsx', `seo({ title: 'مدیریت', description: 'کوتاه', noindex: true })`, opts).filter((x) => x.key === 'description')
  assert.equal(admin.metaDescription, undefined)
  const parts = extractUnits('r.tsx', `seo({ description: composeDescription('بخشی', { fill: 'پرکننده' }) })`, opts)
  assert.ok(parts.length === 2 && parts.every((x) => x.metaDescription === undefined), 'parts of a built description are not descriptions')
})

test('a JSX text span covers its leading white space, so an in-place rewrite does not duplicate it', () => {
  const src = '<p>\n        متن\n      </p>'
  const [u] = extractUnits('a.tsx', src, opts)
  assert.equal(src.slice(u.start, u.end), u.text)
})
