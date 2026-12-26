import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ask, buildIndex, cleanQuestion, words } from './narrator'
import { narratorIndex, narratorPassages } from '../server/narrator/corpus'

test('a question is cut into its telling words; empty words and punctuation fall away', () => {
  assert.deepEqual(words('کوروش چگونه مُرد؟', true), ['کوروش', 'مرگ'])
  assert.deepEqual(words('پايتخت مادها كجا بود', true), ['پایتخت', 'مادها'])
  assert.equal(cleanQuestion('  کوروش   کیست  '), 'کوروش کیست')
  assert.equal(cleanQuestion('آه'), null)
  assert.equal(cleanQuestion('x'.repeat(201)), null)
})

test('the best passage comes first, an unrelated question gets nothing, and one page gives at most two', () => {
  const ix = buildIndex([
    { href: '/a#1', page: 'نادرشاه افشار', heading: 'هند', text: 'نادر در کرنال سپاه گورکانی را شکست داد و به دهلی رفت.' },
    { href: '/a#2', page: 'نادرشاه افشار', heading: 'هند', text: 'از دهلی تخت طاووس و کوه نور را آورد.' },
    { href: '/a#3', page: 'نادرشاه افشار', heading: 'هند', text: 'پس از بازگشت از دهلی مالیات سه سال را بخشید.' },
    { href: '/b', page: 'کریم‌خان زند', text: 'کریم‌خان شیراز را پایتخت کرد و بازار وکیل را ساخت.' },
  ])
  assert.equal(ask(ix, 'نادر در دهلی چه کرد')[0].href, '/a#1')
  assert.ok(ask(ix, 'نادر دهلی').length <= 2)
  assert.deepEqual(ask(ix, 'قیمت بیت‌کوین'), [])
  assert.deepEqual(ask(ix, 'چرا چگونه'), [])
  assert.equal(ask(ix, 'تختگاه کریم‌خان')[0].href, '/b')
})

test('the real corpus: only pages of the site, enough of them, and well-known questions find their page', () => {
  const ps = narratorPassages()
  assert.ok(ps.length > 500)
  for (const p of ps) { assert.match(p.href, /^\/(king|dynasty)\/[a-z0-9-]+(#[\w-]+)?$/); assert.ok(p.text.length >= 40 && p.page) }
  const ix = narratorIndex()
  assert.match(ask(ix, 'کوروش چگونه مرد؟')[0].href, /^\/king\/cyrus-ii#death/)
  assert.match(ask(ix, 'شاپور و والرین')[0].href, /^\/king\/shapur-i/)
  assert.match(ask(ix, 'نادرشاه چرا به هند رفت')[0].href, /^\/king\/nader/)
  assert.deepEqual(ask(ix, 'قیمت بیت کوین چقدر است'), [])
})
