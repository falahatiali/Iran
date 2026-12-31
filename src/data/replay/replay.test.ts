import assert from 'node:assert/strict'
import { test } from 'node:test'
import { offsets, problems } from '../../lib/replay/engine'
import { SERIES } from './index'
import { safarnameh } from './safarnameh'
import { DATED } from './safarnameh.sections'
import { SAFARNAMEH_TEXT } from '../safarnameh/readAll'

test('every series on the shelf is sound, with a unique id', () => {
  assert.equal(new Set(SERIES.map((s) => s.id)).size, SERIES.length)
  for (const s of SERIES) assert.deepEqual(problems(s), [], s.id)
})

test('the Safarnameh series: 17 whole sections, each dated in its own words, opening in order over about a year', () => {
  assert.equal(safarnameh.instalments.length, DATED.length)
  assert.equal(safarnameh.instalments.length, 17)
  const at = offsets(safarnameh)
  assert.equal(at[0], 0)
  assert.ok(at[at.length - 1] > 300 && at[at.length - 1] < 400, String(at[at.length - 1]))
})

test('every text is the section as the source has it, with no «…» of ours, and carries its date words', () => {
  for (const i of safarnameh.instalments) {
    const n = Number(i.id.slice(1))
    assert.equal(i.text, SAFARNAMEH_TEXT[n].text)
    assert.ok(i.text.includes(i.anchor), i.id)
    assert.ok(i.text.length > 200, i.id)
    assert.equal(i.url, `https://ganjoor.net/naserkhosro/safarname/sh${n}`)
    assert.ok(!i.text.includes('[…]'), `${i.id} is whole`)
  }
})

test('the dates in the text agree with the numbers the series uses', () => {
  const YEAR: Record<number, string> = { 437: 'سبع و ثلثین', 438: 'ثمان', 439: 'تسعه و ثلثین', 441: 'احدی و اربعین', 442: 'اثنی و اربعین', 443: 'ثلث و اربعین', 444: 'اربع و اربعین' }
  const MONTH = ['محرم', 'صفر', 'ربیع الاول', 'ربیع الآخر', 'جمادی الاولی', 'جمادی الآخر', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی القعده', 'ذی الحجه']
  for (const [n, y, m, , anchor] of DATED) {
    assert.ok(anchor.includes(MONTH[m - 1]), `${n}: month`)
    if (n !== 5) assert.ok(anchor.includes(YEAR[y]), `${n}: year`)
    assert.ok(SAFARNAMEH_TEXT[n].text.includes(anchor), `${n}: anchor in text`)
  }
})
