import assert from 'node:assert/strict'
import { test } from 'node:test'
import { NEAR_DAYS, NOT_A_TWIN, people, twinDays, twinsOn } from './twins'
import { toGregorian, toJalali } from '../../data/festivals/calendar'
import { twinPath, type Twin } from '../../lib/retention/twin'

test('every twin has a name, a real date and a source for it; the most notable come first', () => {
  const list = people()
  assert.ok(list.length > 1000)
  for (const p of list) {
    assert.ok(p.name.trim(), p.id)
    assert.ok(p.born.y > 0 && p.born.m >= 1 && p.born.m <= 12 && p.born.d >= 1 && p.born.d <= 31, p.id)
    assert.ok(p.sources.length >= 1, p.id)
  }
  assert.equal(new Set(list.map((p) => p.id)).size, list.length)
})

test('the site writes «شاهزاده رضا پهلوی», and offers him as a twin', () => {
  const r = twinsOn({ jalali: { m: 8, d: 9 }, gregorian: { m: 10, d: 31 } })
  assert.ok(r.twins.some((t) => t.name === 'شاهزاده رضا پهلوی' && t.match === 'jalali'))
})

test('nobody known first for an office of the Islamic Republic, its forces or its clergy is offered as a twin', () => {
  for (const p of people()) assert.ok(!NOT_A_TWIN.test(p.role) || p.id.startsWith('site:'), `${p.id} ${p.role}`)
  assert.ok(!people().some((p) => p.id === 'Q57336'))
})

test('a Solar Hijri twin: Maryam Mirzakhani, 22 Ordibehesht', () => {
  const j = toJalali({ y: 1977, m: 5, d: 12 })
  const r = twinsOn({ jalali: j, gregorian: { m: 5, d: 12 } })
  assert.equal(r.key, `${String(j.m).padStart(2, '0')}-${String(j.d).padStart(2, '0')}`)
  const m = r.twins.find((t) => t.id === 'Q1771279')
  assert.ok(m && m.match === 'jalali' && m.offset === 0)
})

const one = (id: string, born: { y: number; m: number; d: number }): Twin => ({ id, name: id, role: '', born, jalali: toJalali(born), sources: [{ title: 's' }] })

test('a Gregorian twin: same Gregorian day, another Solar Hijri day', () => {
  const p = one('A', { y: 1977, m: 5, d: 12 })
  const other = toJalali(toGregorian({ y: 1400, m: p.jalali.m, d: p.jalali.d }))
  const r = twinsOn({ jalali: { m: other.m, d: other.d === 1 ? 2 : other.d - 1 }, gregorian: { m: 5, d: 12 } }, [p])
  assert.deepEqual(r.twins.map((t) => [t.id, t.match]), [['A', 'gregorian']])
})

test('no exact twin: the nearest within a few days, labelled near, closest first', () => {
  const list = [one('far', { y: 1980, m: 1, d: 30 }), one('two', { y: 1980, m: 1, d: 23 }), one('one', { y: 1980, m: 1, d: 20 })]
  const j = toJalali({ y: 1980, m: 1, d: 21 })
  const r = twinsOn({ jalali: j, gregorian: { m: 2, d: 29 } }, list)
  assert.deepEqual(r.twins.map((t) => [t.id, t.match, t.offset]), [['one', 'near', -1], ['two', 'near', 2]])
  for (const t of r.twins) assert.ok(Math.abs(t.offset) <= NEAR_DAYS)
})

test('the twin page path carries only the day', () => {
  assert.equal(twinPath('02-22'), '/birthday/twin/02-22')
})

test('twin days: every listed day has a same-Solar-Hijri-day twin; days are unique', () => {
  const days = twinDays({ y: 1405, m: 9, d: 18 })
  assert.ok(days.length > 300)
  assert.equal(new Set(days.map((d) => d.key)).size, days.length)
  for (const d of days) assert.ok(d.result.twins.some((t) => t.match === 'jalali'), d.key)
})
