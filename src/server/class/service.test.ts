/* «کلاس من» on a real SQLite file: making a class, the teacher's key, students, lessons, answers counted by the
 * server, the first try as the score, the table, removals, caps and the sweep. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { AppError } from '../comments/errors'
import { openStore } from '../comments/storage/sqlite/client'
import { lessonQuestions } from '../../lib/class/lessons'
import { averageOf, classCsv, classTitle, cleanMemory, MAX_LESSONS } from '../../lib/class/model'
import { createClasses, KEEP_IDLE_DAYS, MAKE_PER_DAY } from './service'
import { classStore } from './store'

async function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-class-'))
  const db = await openStore(`file:${path.join(dir, 'c.db')}`)
  let clock = Date.UTC(2026, 11, 17, 12)
  let x = 1
  const store = classStore(db)
  const classes = createClasses({ store, now: () => clock, chance: () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32 } })
  return { classes, store, db, tick: (ms: number) => { clock += ms } }
}
const T = 'player-tttttttttttttttt', A = 'player-aaaaaaaaaaaaaaaa', B = 'player-bbbbbbbbbbbbbbbb'
const rejects = (p: Promise<unknown>, code: string) => assert.rejects(p, (e: unknown) => e instanceof AppError && e.code === code, `expected ${code}`)

test('a class from making to the table', async () => {
  const { classes, db, store } = await setup()
  const made = await classes.make({ player: T, title: 'هفتم 2 <b>', teacher: 'خانم رضایی' })
  const { code, key } = made
  assert.match(code, /^[a-z2-9]{7}$/)
  assert.match(key, /^[A-Za-z0-9_-]{43}$/)
  assert.deepEqual([made.view.title, made.view.teacher, made.view.lessons, made.view.table], ['هفتم ۲ b', 'خانم رضایی', [], []])
  // the key itself is not in the database
  assert.equal((await db.all<{ key_hash: string }>('SELECT key_hash FROM classes')).some((r) => r.key_hash.includes(key)), false)

  // only the key adds lessons
  await rejects(classes.addLesson({ code, key: 'x'.repeat(43), topic: 'mix' }), 'forbidden')
  await rejects(classes.addLesson({ code, key: undefined, topic: 'mix' }), 'forbidden')
  await rejects(classes.addLesson({ code, key, topic: 'dynasty:atlantis' }), 'invalid_input')
  await classes.addLesson({ code, key, topic: 'dynasty:safavids' })
  const withTwo = await classes.addLesson({ code, key, topic: 'mix' })
  assert.deepEqual(withTwo.lessons.map((l) => [l.title, l.href, l.questions]), [['صفویان', '/dynasty/safavids', 8], ['آزمون درهم از تاریخ ایران', null, 10]])
  const [l1, l2] = withTwo.lessons.map((l) => l.id)

  // a stranger sees the class but no table and no questions
  const outside = await classes.get({ code, player: A })
  assert.deepEqual([outside.me, outside.table, outside.students, outside.lessons.length], [null, null, 0, 2])
  await rejects(classes.lesson({ code, player: A, lesson: l1 }), 'forbidden')
  await rejects(classes.submit({ code, player: A, lesson: l1, picks: [] }), 'forbidden')
  await rejects(classes.get({ code, player: A, key: 'y'.repeat(43) }), 'forbidden')

  // students join with a name; a name that is not one is refused
  await rejects(classes.join({ code, player: A, name: '123 !!' }), 'invalid_input')
  await classes.join({ code, player: A, name: 'سارا' })
  const b = await classes.join({ code, player: B, name: 'نیما ۹' })
  assert.deepEqual([b.me?.name, b.students, b.table], ['نیما', 2, null])

  // the questions come without answers
  const open = await classes.lesson({ code, player: A, lesson: l1 })
  assert.equal(open.questions.length, 8)
  assert.deepEqual(Object.keys(open.questions[0]).sort(), ['options', 'q'])
  // the teacher can look at them too
  assert.equal((await classes.lesson({ code, key, lesson: l2 })).questions.length, 10)

  // the server counts; the first try is the score, later ones are practice
  const seed = (await store.lessons(code))[0].seed
  const right = lessonQuestions('dynasty:safavids', seed).map((q) => q.answer)
  const first = await classes.submit({ code, player: A, lesson: l1, picks: right.map((a, i) => (i < 3 ? -1 : a)), score: 8 } as never)
  assert.deepEqual([first.score, first.total, first.counted, first.result], [5, 8, true, { first: 5, best: 5, total: 8, tries: 1 }])
  assert.deepEqual([first.review[0].pick, first.review[0].answer, first.review.length], [-1, right[0], 8])
  const second = await classes.submit({ code, player: A, lesson: l1, picks: right })
  assert.deepEqual([second.score, second.counted, second.result], [8, false, { first: 5, best: 8, total: 8, tries: 2 }])
  await rejects(classes.submit({ code, player: A, lesson: l1, picks: [0, 1] }), 'invalid_input')
  await rejects(classes.submit({ code, player: A, lesson: 99999, picks: right }), 'not_found')

  // a student sees only their own results
  const mine = await classes.get({ code, player: A })
  assert.deepEqual([mine.me?.results[l1], mine.table], [{ first: 5, best: 8, total: 8, tries: 2 }, null])
  assert.deepEqual((await classes.get({ code, player: B })).me?.results, {})

  // the teacher's table, by name
  const table = (await classes.get({ code, key })).table!
  assert.deepEqual(table.map((r) => [r.name, r.results[l1]?.first ?? null]), [['سارا', 5], ['نیما', null]])
  const t = await classes.get({ code, key })
  assert.deepEqual(table.map((r) => averageOf(r, t.lessons)), [63, null])
  assert.equal(classCsv(t, table), '﻿"نام","صفویان","آزمون درهم از تاریخ ایران","میانگین (درصد)"\r\n"سارا",5/8,,63\r\n"نیما",,,\r\n')

  // a name can be changed; removing a student takes their results; removing a lesson takes its results
  assert.equal((await classes.join({ code, player: B, name: 'نیما رضایی' })).students, 2)
  const less = await classes.removeStudent({ code, key, student: table[1].id })
  assert.deepEqual(less.table!.map((r) => r.name), ['سارا'])
  const noLesson = await classes.removeLesson({ code, key, lesson: l1 })
  assert.deepEqual([noLesson.lessons.length, noLesson.table![0].results], [1, {}])
  await rejects(classes.rename({ code, key, title: '!!' }), 'invalid_input')
  assert.deepEqual([(await classes.rename({ code, key, title: 'هشتم الف' })).title, (await classes.card(code))], ['هشتم الف', { title: 'هشتم الف', teacher: null, lessons: 1 }])

  // deleting needs the key, and takes everything
  await rejects(classes.remove({ code, key: 'z'.repeat(43) }), 'forbidden')
  assert.deepEqual(await classes.remove({ code, key }), { gone: true })
  await rejects(classes.get({ code }), 'not_found')
  assert.equal(await classes.card(code), null)
  for (const table of ['class_lessons', 'class_students', 'class_results']) assert.equal(Number((await db.get<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`))?.n), 0, table)
})

test('caps, bad input and the sweep', async () => {
  const { classes, tick } = await setup()
  await rejects(classes.make({ player: 'short', title: 'هفتم' }), 'invalid_input')
  await rejects(classes.make({ player: T, title: '   ' }), 'invalid_input')
  await rejects(classes.get({ code: 'NOPE' }), 'not_found')
  const made = []
  for (let i = 0; i < MAKE_PER_DAY; i++) made.push(await classes.make({ player: T, title: 'کلاس' }))
  await rejects(classes.make({ player: T, title: 'کلاس' }), 'too_many_requests')
  assert.equal(new Set(made.map((m) => m.code)).size, MAKE_PER_DAY)
  assert.equal(new Set(made.map((m) => m.key)).size, MAKE_PER_DAY)
  // one class's key does not open another
  await rejects(classes.addLesson({ code: made[0].code, key: made[1].key, topic: 'mix' }), 'forbidden')
  for (let i = 0; i < MAX_LESSONS; i++) await classes.addLesson({ code: made[0].code, key: made[0].key, topic: 'mix' })
  await rejects(classes.addLesson({ code: made[0].code, key: made[0].key, topic: 'mix' }), 'too_many_requests')

  // a class that is used stays; idle ones go after 400 days
  tick((KEEP_IDLE_DAYS - 1) * 86_400_000)
  await classes.join({ code: made[1].code, player: A, name: 'سارا' })
  tick(2 * 86_400_000)
  assert.equal(await classes.sweep(), MAKE_PER_DAY - 1)
  assert.equal((await classes.get({ code: made[1].code })).students, 1)
  await rejects(classes.get({ code: made[0].code }), 'not_found')
})

test('names and what a browser remembers', () => {
  assert.deepEqual([classTitle('هفتم ٢'), classTitle(' 7th B '), classTitle('۷'), classTitle(null), classTitle('<script>')], ['هفتم ۲', null, null, null, 'script'])
  assert.equal(Array.from(classTitle('ک'.repeat(80))!).length, 30)
  const key = 'k'.repeat(43)
  assert.deepEqual(cleanMemory({ teach: { abcdefg: { key, title: 'هفتم' }, BAD: { key, title: 'x' }, hjkmnpq: { key: 'short', title: 'x' } }, sit: { abcdefg: { title: 5 }, 'no way': {} } }),
    { teach: { abcdefg: { key, title: 'هفتم' } }, sit: { abcdefg: { title: 'abcdefg' } } })
  assert.deepEqual(cleanMemory('junk'), { teach: {}, sit: {} })
})
