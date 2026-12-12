import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ago, cleanTopic, linksOf, looksLikeFlood, normalizeTag, tagsOf, tokenize } from './rules'

test('tokenize: tags, mentions and links in order, trailing punctuation left out of a link', () => {
  const t = tokenize('سلام @ali_1 به #تخت_جمشید، ببین https://example.org/a?b=1. پایان')
  assert.deepEqual(t.map((x) => x.t), ['text', 'mention', 'text', 'tag', 'text', 'link', 'text'])
  assert.equal((t[1] as { v: string }).v, 'ali_1')
  assert.equal((t[3] as { v: string }).v, 'تخت_جمشید')
  assert.equal((t[5] as { v: string }).v, 'https://example.org/a?b=1')
  assert.equal(t.map((x) => (x.t === 'text' ? x.v : '')).join('').includes('پایان'), true)
})

test('tokenize: an email or a word-glued # is not a mention or a tag', () => {
  assert.deepEqual(tokenize('mail me a@b.com and a#b'), [{ t: 'text', v: 'mail me a@b.com and a#b' }])
})

test('tags are normalised, unique and at most five', () => {
  assert.equal(normalizeTag('كوروش'), 'کوروش')
  assert.deepEqual(tagsOf('#کوروش #كوروش #a1 #b2 #c3 #d4 #e5 #f6'), ['کوروش', 'a1', 'b2', 'c3', 'd4'])
  assert.deepEqual(linksOf('x https://a.org y http://b.org/z)'), ['https://a.org', 'http://b.org/z'])
})

test('flood: a run of one letter is spam, a laugh in a sentence is not', () => {
  assert.equal(looksLikeFlood('ه'.repeat(60)), true)
  assert.equal(looksLikeFlood('abababababababababababababababababab'), true)
  assert.equal(looksLikeFlood('ههههه این تاریخ خیلی جالب است و من دوستش دارم'), false)
})

test('topic is a page of this site only', () => {
  assert.equal(cleanTopic('/king/cyrus-ii/'), '/king/cyrus-ii')
  assert.equal(cleanTopic('https://x.org'), '')
  assert.equal(cleanTopic('//x.org'), '')
  assert.equal(cleanTopic('/a?b=1'), '')
})

test('ago speaks Persian', () => {
  const n = 1_000_000_000_000
  assert.equal(ago(n - 10_000, n), 'همین حالا')
  assert.equal(ago(n - 5 * 60_000, n), '۵ دقیقه پیش')
  assert.equal(ago(n - 3 * 3600_000, n), '۳ ساعت پیش')
})
