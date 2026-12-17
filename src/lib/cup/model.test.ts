import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CUP_FIRST, CUP_QUESTIONS, cupCalendar, cupClock, cupDateLabel, cupEnd, cupPicks, cupQuestions, cupScore, cupStart, cupText, medalOf, openQuestion,
} from './model'

const at = (iso: string) => Date.parse(iso)

test('the clock of the cup: Friday 21:00 in Tehran, ten minutes', () => {
  // 21:00 in Tehran is 17:30 UTC
  assert.equal(cupStart(CUP_FIRST), at('2026-12-18T17:30:00Z'))
  assert.equal(cupStart('2026-12-25'), at('2026-12-25T17:30:00Z'))
  for (const bad of ['2026-12-17', '2026-12-11', '2026-02-30', 'friday', '2026-12-18x']) assert.equal(cupStart(bad), null, bad)
  assert.equal(cupDateLabel(CUP_FIRST), 'جمعه ۲۷ آذر ۱۴۰۵')

  // before the first cup
  let c = cupClock(at('2026-12-17T10:00:00Z'))
  assert.deepEqual([c.live, c.last, c.next.week], [null, null, '2026-12-18'])
  // one second before, the first second, the last second, and the second after
  c = cupClock(at('2026-12-18T17:29:59Z'))
  assert.equal(c.live, null)
  c = cupClock(at('2026-12-18T17:30:00Z'))
  assert.deepEqual([c.live?.week, c.next.week, c.last], ['2026-12-18', '2026-12-25', null])
  assert.equal(c.live!.end, cupEnd(c.live!.start))
  c = cupClock(at('2026-12-18T17:39:59Z'))
  assert.equal(c.live?.week, '2026-12-18')
  c = cupClock(at('2026-12-18T17:40:00Z'))
  assert.deepEqual([c.live, c.last?.week, c.next.week], [null, '2026-12-18', '2026-12-25'])
  // midweek, and the second cup with the first behind it
  c = cupClock(at('2026-12-22T08:00:00Z'))
  assert.deepEqual([c.live, c.last?.week, c.next.week, c.next.start], [null, '2026-12-18', '2026-12-25', at('2026-12-25T17:30:00Z')])
  c = cupClock(at('2026-12-25T17:35:00Z'))
  assert.deepEqual([c.live?.week, c.last?.week, c.next.week], ['2026-12-25', '2026-12-18', '2027-01-01'])
  // late Friday night in Tehran is already Saturday there, still Friday in UTC
  c = cupClock(at('2026-12-18T21:00:00Z'))
  assert.deepEqual([c.live, c.last?.week], [null, '2026-12-18'])
  // every start is a Friday at 21:00 Tehran for years
  for (let t = at('2027-01-01T00:00:00Z'), i = 0; i < 400; i++, t += 6.9 * 86_400_000) {
    const n = cupClock(t).next
    assert.equal(cupStart(n.week), n.start, n.week)
  }
})

test('ten questions from a seed, none twice; a player sees no answer; picks are cleaned and counted', () => {
  for (const seed of [1, 77, 123456, 0x7ffffffe]) {
    const qs = cupQuestions(seed)
    assert.equal(qs.length, CUP_QUESTIONS)
    assert.equal(new Set(qs.map((q) => q.q)).size, CUP_QUESTIONS)
    assert.deepEqual(qs, cupQuestions(seed))
    for (const q of qs) {
      assert.deepEqual(Object.keys(openQuestion(q)).sort(), ['kind', 'options', 'q'])
      assert.ok(q.options[q.answer])
    }
    const right = qs.map((q) => q.answer)
    assert.equal(cupScore(qs, right), 10)
    assert.equal(cupScore(qs, cupPicks(qs, [...right.slice(0, 7), -1, 99, 'x'])!), 7)
    assert.equal(cupPicks(qs, right.slice(0, 9)), null)
    assert.equal(cupPicks(qs, 'no'), null)
  }
})

test('medals, the words that travel, and the calendar file', () => {
  assert.deepEqual([1, 2, 3, 4, 90].map(medalOf), ['gold', 'silver', 'bronze', 'played', 'played'])
  const row = { rank: 2, name: 'سارا', score: 8, ms: 61_000, pub: 'abcdefghjk' }
  assert.match(cupText({ week: CUP_FIRST, row, players: 40, final: true }), /^جام جمعهٔ تاریخ ایران \(جمعه ۲۷ آذر ۱۴۰۵\): ۸ از ۱۰ و مدال نقره گرفتم\./)
  assert.match(cupText({ week: CUP_FIRST, row: { ...row, rank: 12 }, players: 40, final: true }), /نفر ۱۲ از ۴۰ شدم/)
  assert.match(cupText({ week: CUP_FIRST, row, players: 40, final: false }), /فعلاً نفر ۲ هستم/)
  const ics = cupCalendar(cupStart(CUP_FIRST)!)
  assert.ok(ics.includes('DTSTART:20261218T173000Z') && ics.includes('DTEND:20261218T174000Z') && ics.includes('RRULE:FREQ=WEEKLY'))
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR'))
})
