import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import type { StoryPoemText } from '../data/shahnameh/poems/types'
import { POEM_SLUGS } from '../data/shahnameh/poems/load'
import { SECRET_SLUGS, hasSecrets, loadSecrets } from '../data/shahnameh/secrets/load'
import type { VerseRef } from '../data/shahnameh/secrets/types'
import { countWord, knotAt, knotsWith, longestGap, plainWord, weave, wordsOf } from './shahnamehWeave'

const poemOf = (slug: string) => JSON.parse(readFileSync(path.resolve(import.meta.dirname, `../data/shahnameh/poems/${slug}.json`), 'utf8')) as StoryPoemText

test('words: one spelling, no vowel marks, a half-space splits', () => {
  assert.equal(plainWord('كي'), 'کی')
  assert.deepEqual(wordsOf('جامهٔ تُرکوار'), ['جامه', 'ترکوار'])
  assert.deepEqual(wordsOf('ژنده‌رزم، آنگهی؟'), ['ژنده', 'رزم', 'آنگهی'])
  assert.deepEqual(wordsOf('  '), [])
})

test('the carpet of Sohrab has one knot for each of its 1,057 bayts', () => {
  const poem = poemOf('sohrab')
  const knots = weave(poem)
  assert.equal(knots.length, 1057)
  assert.equal(knots.length, poem.coupletCount)
  assert.equal(poem.poems.length, 21)
  assert.deepEqual(knots.map((k) => k.i), knots.map((_, at) => at + 1))
  assert.equal(knots.at(-1)?.part, 21)
})

test('«پدر» and «پسر» share a bayt four times in Sohrab, with 756 bayts before the last', () => {
  const knots = weave(poemOf('sohrab'))
  const hits = knotsWith(knots, ['پدر', 'پسر'])
  assert.deepEqual(hits, [102, 140, 153, 910])
  assert.deepEqual(longestGap(hits), { between: 756, from: 153, to: 910 })
  assert.equal(knots[909].b, 'پسر پیش چشم پدر خوار گشت')
})

test('word counts in Sohrab', () => {
  const knots = weave(poemOf('sohrab'))
  assert.equal(countWord(knots, 'رستم'), 83)
  assert.equal(countWord(knots, 'سهراب'), 77)
  assert.equal(countWord(knots, 'پدر'), 22)
  assert.equal(countWord(knots, 'پسر'), 6)
  assert.equal(countWord(knots, 'نوشدارو'), 1)
  assert.deepEqual(knotsWith(knots, ['نوشدارو']).length, 1)
  assert.deepEqual(knotsWith(knots, []), [])
  assert.equal(longestGap([5]), null)
})

test('every story with a «رازها» tab has a poem, and every verse it points to exists', async () => {
  for (const slug of SECRET_SLUGS) {
    assert.ok((POEM_SLUGS as readonly string[]).includes(slug))
    assert.ok(hasSecrets(slug))
    const secrets = await loadSecrets(slug)
    assert.ok(secrets)
    assert.equal(secrets.slug, slug)
    const knots = weave(poemOf(slug))
    const refs: VerseRef[] = [
      ...secrets.doors.lock.verses,
      ...secrets.doors.fate.verses,
      ...secrets.doors.list.flatMap((d) => d.verses),
      ...secrets.banners.list.flatMap((b) => b.verses),
      ...secrets.banners.reason.verses,
    ]
    for (const r of refs) assert.ok(knotAt(knots, r.ganjoorId, r.n), `${slug}: no bayt ${r.ganjoorId}:${r.n}`)
    for (const p of secrets.weave.presets) assert.ok(knotsWith(knots, p.words).length > 0, `${slug}: preset «${p.label}» lights nothing`)
    assert.equal(new Set(secrets.doors.list.map((d) => d.id)).size, secrets.doors.list.length)
  }
  assert.equal(hasSecrets('zal'), false)
  assert.equal(await loadSecrets('zal'), undefined)
})

test('Sohrab: the verses behind the doors and banners say what the page says they say', async () => {
  const secrets = await loadSecrets('sohrab')
  assert.ok(secrets)
  const knots = weave(poemOf('sohrab'))
  const text = (refs: VerseRef[]) => refs.map((r) => { const k = knotAt(knots, r.ganjoorId, r.n); return k ? `${k.a} ${k.b}` : '' }).join(' ')
  const door = (id: string) => { const d = secrets.doors.list.find((x) => x.id === id); assert.ok(d, id); return text(d.verses) }
  assert.equal(secrets.doors.list.length, 7)
  assert.match(text(secrets.doors.lock.verses), /پدر را نباید که داند پسر/)
  assert.match(door('tahmineh'), /تو پور گو پیلتن رستمی/)
  assert.match(door('tahmineh'), /پسر دارم و باشد او کودکی/)
  assert.match(door('zhende-razm'), /تهمتن یکی مشت بر گردنش/)
  assert.match(door('zhende-razm'), /بدان تا پدر را نماید به من/)
  assert.match(door('hojir'), /نامش ندارم بویر/)
  assert.match(door('denial'), /من ایدون گمانم که تو رستمی/)
  assert.match(door('denial'), /چنین داد پاسخ که رستم نیم/)
  assert.match(door('human'), /گمانی برم من که او رستمست/)
  assert.match(door('peace'), /دل من همی با تو مهر آورد/)
  assert.match(door('cure'), /ازان نوشدارو که در گنج تست/)
  const banner = (id: string) => { const b = secrets.banners.list.find((x) => x.id === id); assert.ok(b, id); return { b, t: text(b.verses) } }
  for (const [id, device] of [['kavus', 'خورشید'], ['tus', 'پیل'], ['gudarz', 'شیر'], ['rostam', 'اژدها'], ['giv', 'گرگ'], ['goraz', 'گراز']] as const) {
    const { b, t } = banner(id)
    assert.equal(b.device, device)
    assert.ok(wordsOf(t).some((w) => w.includes(device)), `${id}: «${device}» is not in its bayts`)
  }
  assert.deepEqual(secrets.banners.list.filter((b) => b.hidden).map((b) => b.id), ['rostam'])
})
