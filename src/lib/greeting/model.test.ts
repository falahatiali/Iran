import test from 'node:test'
import assert from 'node:assert/strict'
import { VERSES } from '../../data/greeting/verses'
import { greetingCardSvg, designSwatchSvg } from '../og/greetingCard'
import type { Measure } from '../og/card'
import { cardYear, DEFAULT_CARD, DESIGNS, DESIGNS_FOR, GREETING_SIZES, GREETINGS, greetingFrom, greetingImagePath, greetingPagePath, greetingText, OCCASIONS, parseSearch, type GreetingSize } from './model'

const measure: Measure = (s, _face, size) => s.length * size * 0.5

test('the year on a card: Yalda in its own year, Nowruz the coming one', () => {
  assert.equal(cardYear('yalda', { y: 1405, m: 9, d: 26 }), 1405)
  assert.equal(cardYear('yalda', { y: 1405, m: 10, d: 1 }), 1405)
  assert.equal(cardYear('nowruz', { y: 1405, m: 9, d: 26 }), 1406)
  assert.equal(cardYear('nowruz', { y: 1405, m: 12, d: 29 }), 1406)
  assert.equal(cardYear('nowruz', { y: 1406, m: 1, d: 3 }), 1406)
  assert.equal(cardYear('nowruz', { y: 1406, m: 1, d: 25 }), 1407)
})

test('a link is cleaned: names are letters only, numbers stay in range', () => {
  assert.deepEqual(parseSearch({ n: 'علی ۱۲۳ <b>', to: '  مامان‮ ', g: '2', y: '1405' }), { g: 2, y: 1405, n: 'علی b', to: 'مامان' })
  assert.deepEqual(parseSearch({ n: '123', g: '99', y: '2025', to: 7 }), {})
  assert.deepEqual(parseSearch({ g: '0' }), {})
})

test('a card exists only for a real occasion, verse and design', () => {
  assert.equal(greetingFrom('yalda', 'hafez-166-4', 'anar', {}, 1405)?.verse.id, 'hafez-166-4')
  assert.equal(greetingFrom('eid', 'hafez-166-4', 'anar', {}, 1405), null)
  assert.equal(greetingFrom('yalda', 'hafez-1-1', 'anar', {}, 1405), null)
  assert.equal(greetingFrom('yalda', 'hafez-166-4', 'rose', {}, 1405), null)
  // a greeting line the occasion does not have falls back to the first
  assert.equal(greetingFrom('yalda', 'hafez-166-4', 'anar', { g: 7 }, 1405)?.line, 0)
  for (const o of OCCASIONS) assert.ok(greetingFrom(o, DEFAULT_CARD[o].verse, DEFAULT_CARD[o].design, {}, 1405))
})

test('links carry the choices and the cleaned names, and read back the same', () => {
  const g = greetingFrom('nowruz', 'khayyam-19', 'sabzeh', { g: 3, n: 'سارا', to: 'بابا' }, 1406)!
  const page = greetingPagePath(g)
  assert.ok(page.startsWith('/greeting/card/nowruz/khayyam-19/sabzeh?'))
  const q = Object.fromEntries(new URLSearchParams(page.split('?')[1]))
  assert.deepEqual(greetingFrom('nowruz', 'khayyam-19', 'sabzeh', parseSearch(q), 1400), g)
  assert.ok(greetingImagePath(g, 'story').startsWith('/card/greeting/nowruz/khayyam-19/sabzeh/story?'))
  assert.ok(greetingText(g).startsWith('بابا جان، هر روزتان نوروز، نوروزتان پیروز\n«'))
})

test('every design draws every verse in every size, with the verse and the names in it', () => {
  for (const design of DESIGNS) {
    for (const size of Object.keys(GREETING_SIZES) as GreetingSize[]) {
      for (const v of VERSES) {
        const o = v.occasions[0]
        const g = greetingFrom(o, v.id, design, { g: GREETINGS[o].length - 1, n: 'خانوادهٔ فلاحتی', to: 'پدربزرگ' }, 1405)!
        const svg = greetingCardSvg(g, size, measure)
        assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'))
        assert.ok(!/NaN|undefined|Infinity/.test(svg), `${design} ${size} ${v.id}`)
        for (const l of v.lines) assert.ok(svg.includes(l), `${design} ${size} ${v.id}`)
        assert.ok(svg.includes('برای پدربزرگ') && svg.includes('از طرف خانوادهٔ فلاحتی'))
        assert.ok(svg.includes('iiraan.com/greeting'))
        assert.ok(!/<image|href=/.test(svg), 'a card holds no outside image')
      }
    }
  }
})

test('a name cannot break out of the SVG', () => {
  const g = { ...greetingFrom('yalda', 'hafez-166-4', 'anar', {}, 1405)!, to: '<script>&"' }
  const svg = greetingCardSvg(g, 'post', measure)
  assert.ok(!svg.includes('<script>'))
})

test('each occasion offers all six designs, and a swatch keeps its ids to itself', () => {
  for (const o of OCCASIONS) assert.deepEqual([...DESIGNS_FOR[o]].sort(), [...DESIGNS].sort())
  const a = designSwatchSvg('anar'), b = designSwatchSvg('shab')
  assert.ok(a.includes('id="anar-bg"') && b.includes('id="shab-bg"'))
  assert.ok(!/id="bg"|url\(#bg\)/.test(a + b))
})
