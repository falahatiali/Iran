import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HIGHLIGHTS, lifeParam, parseLifeParam, SHOWN_PER_YEAR, stageOf, ageLabel, bornLabel, lifeText } from '../../lib/life/model'
import { yearEvents } from '../retention/birthYear'
import { lifeLine } from './line'

test('the address of a life line: a Solar Hijri year, or a Gregorian one with g', () => {
  assert.deepEqual(parseLifeParam('1365', 1405), { calendar: 'jalali', year: 1365 })
  assert.deepEqual(parseLifeParam('1986g', 1405), { calendar: 'gregorian', year: 1986 })
  assert.equal(lifeParam({ calendar: 'gregorian', year: 1986 }), '1986g')
  for (const bad of ['', '136', '13655', '1406', '1259', '2027g', '1880g', '1365x', 1365, null]) assert.equal(parseLifeParam(bad, 1405), null, String(bad))
  assert.deepEqual(parseLifeParam('1405', 1405), { calendar: 'jalali', year: 1405 })
  assert.deepEqual(parseLifeParam('2026g', 1405), { calendar: 'gregorian', year: 2026 })
})

test('a life line: one row a year from birth to now, entries only from the site, weightiest first', () => {
  const l = lifeLine({ calendar: 'jalali', year: 1365 }, 1405)
  assert.deepEqual([l.born, l.now, l.age, l.years.length], [1365, 1405, 40, 41])
  assert.deepEqual(l.years.map((y) => y.age), Array.from({ length: 41 }, (_, i) => i))
  assert.deepEqual([l.years[0].jalali, l.years[0].gregorian, l.years[40].jalali, l.years[40].gregorian], [1365, 1986, 1405, 2026])
  const known = new Map(yearEvents().map((e) => [e.id, e]))
  let shown = 0
  for (const y of l.years) {
    assert.ok(y.events.length <= SHOWN_PER_YEAR)
    shown += y.events.length + y.more
    for (const e of y.events) {
      const src = known.get(e.id)
      assert.ok(src, e.id)
      assert.equal(e.title, src.title)
      assert.equal(e.href, src.href)
      assert.ok(e.sources.length >= 1, `${e.id} has a source`)
      assert.ok(e.sources.every((s) => s.title && (s.url === undefined || /^https?:\/\//.test(s.url))))
    }
    assert.equal(new Set(y.events.map((e) => e.title)).size, y.events.length, `no repeated title in ${y.jalali}`)
  }
  assert.equal(shown, l.total)
  assert.ok(l.total > 100)
  // the end of the war is a line of the site's timeline in 1367, when this reader was two
  const y1367 = l.years.find((y) => y.jalali === 1367)!
  assert.ok(y1367.events.some((e) => e.title.includes('۵۹۸')), y1367.events.map((e) => e.title).join(' | '))
})

test('the card picks a few standing-alone lines, spread over the life, oldest first', () => {
  for (const year of [1320, 1340, 1365, 1385, 1400]) {
    const l = lifeLine({ calendar: 'jalali', year }, 1405)
    assert.ok(l.highlights.length <= HIGHLIGHTS)
    assert.ok(l.highlights.length >= 2, `${year}: ${l.highlights.length}`)
    assert.deepEqual(l.highlights.map((h) => h.age), [...l.highlights.map((h) => h.age)].sort((a, b) => a - b))
    for (const h of l.highlights) {
      assert.ok(!h.id.startsWith('day:'), h.id)
      assert.equal(h.jalali, year + h.age)
      assert.ok(l.years[h.age].events.some((e) => e.id === h.id) || l.years[h.age].more > 0)
    }
  }
})

test('a Gregorian birth year, a newborn, rulers by age, and the words', () => {
  const g = lifeLine({ calendar: 'gregorian', year: 1950 }, 1405)
  assert.deepEqual([g.born, g.age], [1329, 76])
  assert.equal(bornLabel(g), 'متولد ۱۹۵۰ میلادی')
  const shah = g.rulers.find((r) => r.name.includes('محمدرضا'))
  assert.ok(shah, g.rulers.map((r) => r.name).join(','))
  assert.deepEqual([shah.fromAge, shah.toAge], [0, 29])
  assert.match(shah.href, /^\/dynasty\//)

  const baby = lifeLine({ calendar: 'jalali', year: 1405 }, 1405)
  assert.deepEqual([baby.age, baby.years.length], [0, 1])
  assert.equal(bornLabel(baby), 'متولد ۱۴۰۵')
  assert.deepEqual([ageLabel(0), ageLabel(7)], ['سال تولد', '۷ سالگی'])
  assert.deepEqual([stageOf(0).id, stageOf(12).id, stageOf(29).id, stageOf(30).id, stageOf(95).id], ['child', 'teen', 'young', 'thirties', 'later'])
  assert.match(lifeText(lifeLine({ calendar: 'jalali', year: 1365 }, 1405)), /^زندگی من کنار تاریخ ایران \(متولد ۱۳۶۵\): [۰-۹]+ رویداد منبع‌دار در ۴۱ سال\./)
})
