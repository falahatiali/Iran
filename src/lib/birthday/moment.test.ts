import assert from 'node:assert/strict'
import test from 'node:test'
import { dayOrNight, hijriLunar, minutesLived, offsetAt, parseBirthTime, sunTimes, validTz, wallTime, zonedInstant } from './moment'

const T = 'Asia/Tehran'
const iso = (u: number) => new Date(u).toISOString()

test('birth time: HH:MM in Latin or Persian digits, nothing else', () => {
  assert.deepEqual(parseBirthTime('07:05'), { h: 7, min: 5 })
  assert.deepEqual(parseBirthTime('۲۳:۵۹'), { h: 23, min: 59 })
  for (const bad of ['24:00', '12:60', '7', '', null, 'aa:bb', '12:5']) assert.equal(parseBirthTime(bad), null, String(bad))
})

test('time zones: real IANA zones only', () => {
  assert.equal(validTz('Asia/Tehran'), 'Asia/Tehran')
  assert.equal(validTz('Europe/Berlin'), 'Europe/Berlin')
  for (const bad of ['Mars/Olympus', '', 'x'.repeat(80), '../../etc', 42]) assert.equal(validTz(bad), null, String(bad))
})

test('Tehran standard time is UTC+3:30; summer time (until 2022) UTC+4:30; none since', () => {
  assert.equal(offsetAt(Date.UTC(2020, 0, 15), T), 210)
  assert.equal(offsetAt(Date.UTC(2020, 6, 15), T), 270)
  assert.equal(offsetAt(Date.UTC(2024, 6, 15), T), 210)
  const winter = zonedInstant({ y: 1992, m: 1, d: 30 }, { h: 8, min: 15 }, T)
  assert.equal(iso(winter.utc), '1992-01-30T04:45:00.000Z')
  assert.equal(winter.gap || winter.ambiguous, false)
  const summer = zonedInstant({ y: 2015, m: 7, d: 1 }, { h: 12, min: 0 }, T)
  assert.equal(iso(summer.utc), '2015-07-01T07:30:00.000Z')
  assert.equal(summer.offsetMin, 270)
})

test('the hour the clocks skipped: read one hour later, as the clock showed it', () => {
  const m = zonedInstant({ y: 2020, m: 3, d: 21 }, { h: 0, min: 30 }, T)
  assert.equal(m.gap, true)
  assert.equal(iso(m.utc), '2020-03-20T21:00:00.000Z')
  assert.deepEqual(wallTime(m.utc, T), { y: 2020, m: 3, d: 21, h: 1, min: 30 })
})

test('the hour the clocks repeated: the first of the two, flagged', () => {
  const m = zonedInstant({ y: 2020, m: 9, d: 20 }, { h: 23, min: 30 }, T)
  assert.equal(m.ambiguous, true)
  assert.equal(iso(m.utc), '2020-09-20T19:00:00.000Z')
  assert.equal(m.offsetMin, 270)
})

test('another zone, its own summer time (Berlin, last Sunday of March 2021, 02:30 does not exist)', () => {
  const m = zonedInstant({ y: 2021, m: 3, d: 28 }, { h: 2, min: 30 }, 'Europe/Berlin')
  assert.equal(m.gap, true)
  assert.deepEqual(wallTime(m.utc, 'Europe/Berlin'), { y: 2021, m: 3, d: 28, h: 3, min: 30 })
  const ny = zonedInstant({ y: 1990, m: 12, d: 1 }, { h: 9, min: 0 }, 'America/New_York')
  assert.equal(iso(ny.utc), '1990-12-01T14:00:00.000Z')
})

test('minutes lived', () => {
  assert.equal(minutesLived(0, 90 * 60_000 + 59_000), 90)
  assert.equal(minutesLived(1000, 0), null)
})

test('Tehran sunrise and sunset (NOAA equations), and day or night', () => {
  const s = sunTimes({ y: 2026, m: 6, d: 21 })!
  // about 05:48 and 20:23 Tehran time on the solstice
  assert.ok(Math.abs(s.sunrise - Date.UTC(2026, 5, 21, 1, 18)) < 3 * 60_000, iso(s.sunrise))
  assert.ok(Math.abs(s.sunset - Date.UTC(2026, 5, 21, 15, 53)) < 3 * 60_000, iso(s.sunset))
  assert.equal(dayOrNight(Date.UTC(2026, 5, 21, 8), { y: 2026, m: 6, d: 21 })?.day, true)
  assert.equal(dayOrNight(Date.UTC(2026, 5, 21, 20), { y: 2026, m: 6, d: 21 })?.day, false)
})

test('the lunar Hijri date by the arithmetic calendar', () => {
  assert.deepEqual({ ...hijriLunar({ y: 1992, m: 1, d: 30 }), label: undefined }, { y: 1412, m: 7, d: 25, label: undefined })
  assert.match(hijriLunar({ y: 1992, m: 1, d: 30 })!.label, /رجب/)
})
