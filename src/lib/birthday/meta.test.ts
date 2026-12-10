import assert from 'node:assert/strict'
import test from 'node:test'
import { birthdayDay } from '../../server/birthday/day'
import { resolveBirthday } from './date'
import { birthdayDescription } from './meta'
import { metaDescriptionProblem } from '../persianStyle/meta'

const LENGTHS = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]

test('every day of the year has a birthday meta description that fits a search result whole', async () => {
  const today = { y: 1405, m: 9, d: 19 }
  const problems: string[] = []
  for (let m = 1; m <= 12; m++) for (let d = 1; d <= LENGTHS[m - 1]; d++) {
    const key = `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    const b = resolveBirthday({ calendar: 'jalali', m, d }, today)
    assert.ok(b, key)
    const text = birthdayDescription(await birthdayDay(b, today))
    const p = metaDescriptionProblem(text)
    if (p) problems.push(`${key}: ${p} — ${text}`)
  }
  assert.deepEqual(problems, [])
})
