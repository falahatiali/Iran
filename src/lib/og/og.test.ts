import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { cardSvg, ogImage, wrap, type Measure, type OgCard } from './card'
import { historyCards, kingQuotes, libraryCards, type GhazalIndexEntry, type SaadiIndex } from './targets'
import { quoteId } from './quoteId'
import { kingPaths } from '../publicPaths'
import { dynasties } from '../../data/dynasties'
import { featuredKings } from '../../data/featured'
import { GHAZAL_COUNT } from '../../data/library/hafez/paths'

const root = path.resolve(import.meta.dirname, '../../..')
const json = <T>(rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) as T
const fake: Measure = (s, _f, size) => s.length * size * 0.5

test('wrap keeps lines inside the width and ellipsises the last kept line', () => {
  const lines = wrap('یک دو سه چهار پنج شش هفت هشت نه ده', 100, 2, 'regular', 20, fake)
  assert.equal(lines.length, 2)
  for (const l of lines) assert.ok(fake(l, 'regular', 20) <= 100 + 20, l)
  assert.ok(lines[1].endsWith('…'))
  assert.deepEqual(wrap('کوتاه', 500, 2, 'regular', 20, fake), ['کوتاه'])
})

test('cardSvg escapes text, marks it right-to-left and draws the photo only when given', () => {
  const card: OgCard = { kind: 'king', id: 'x', kicker: 'a & b', title: 'عنوان <script>', sub: 'زیر', chips: ['۱–۲ م'] }
  const svg = cardSvg(card, fake)
  assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'))
  assert.ok(!svg.includes('<script>'))
  assert.ok(svg.includes('a &amp; b'))
  assert.ok(svg.includes('direction="rtl"') && svg.includes('\u200F'))
  assert.ok(!svg.includes('<image'))
  assert.ok(cardSvg(card, fake, 'data:image/jpeg;base64,AA==').includes('<image'))
  const verse = cardSvg({ kind: 'ghazal', id: '1', kicker: 'دیوان حافظ', title: 'غزل ۱', verse: ['مصراع یک', 'مصراع دو'] }, fake)
  assert.ok(verse.includes('Noto Nastaliq Urdu') && verse.includes('مصراع دو'))
})

test('ogImage is a site-relative jpeg under /og', () => {
  assert.equal(ogImage('king', 'cyrus-ii'), '/og/king/cyrus-ii.jpg')
  assert.equal(ogImage('ghazal', 12), '/og/ghazal/12.jpg')
})

const cards = [
  ...historyCards(),
  ...libraryCards(
    json<{ ghazals: GhazalIndexEntry[] }>('src/data/library/hafez/text/index.json').ghazals,
    json<SaadiIndex>('src/data/library/saadi/text/bustan/index.json'),
    json<SaadiIndex>('src/data/library/saadi/text/golestan/index.json'),
  ),
]
const ids = (kind: OgCard['kind']) => new Set(cards.filter((c) => c.kind === kind).map((c) => c.id))

test('every king, dynasty and ghazal page has a card, and ids are unique', () => {
  const kings = ids('king')
  for (const p of kingPaths()) assert.ok(kings.has(p.slice('/king/'.length)), p)
  for (const d of dynasties) assert.ok(ids('dynasty').has(d.slug), d.slug)
  assert.equal(ids('ghazal').size, GHAZAL_COUNT)
  for (const k of ['era', 'event', 'place', 'bustan', 'golestan', 'quote'] as const) assert.ok(ids(k).size > 0, k)
  const all = cards.map((c) => `${c.kind}/${c.id}`)
  assert.equal(new Set(all).size, all.length)
})

test('cards only use local photos that exist, and carry no empty text', () => {
  for (const c of cards) {
    assert.ok(c.title.trim() && c.kicker.trim(), `${c.kind}/${c.id}`)
    if (c.photo) {
      assert.ok(c.photo.startsWith('/'), c.photo)
      assert.ok(fs.existsSync(path.join(root, 'public', c.photo)), c.photo)
    }
  }
})

test('quote cards match the buttons on the page: same id, Persian text from the dossier', () => {
  const quotes = ids('quote')
  for (const k of Object.values(featuredKings)) {
    for (const q of kingQuotes(k).filter((x) => x.fa)) {
      const id = quoteId(k.slug, q)
      assert.ok(quotes.has(id), id)
      const card = cards.find((c) => c.kind === 'quote' && c.id === id)!
      assert.equal(card.quote?.text, q.fa)
    }
  }
})
