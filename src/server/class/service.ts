/* «کلاس من» on the server. A teacher makes a class and gets its secret key once (only its hash is kept); whoever
 * holds the key may add and remove lessons, see the table, take a student out and delete the class. A student
 * joins with a first name and a random key from the browser, gets a lesson's questions without their answers,
 * and sends picks; the server counts. The first try is the score in the table; later tries are practice. A
 * student sees only their own results. A class nobody touches for 400 days is deleted. */
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { AppError } from '../comments/errors'
import { PLAYER_KEY, CODE_ALPHABET } from '../../lib/duel/model'
import { cleanLessonPicks, isTopic, lessonQuestions, lessonScore, topicHref, topicTitle, type Topic } from '../../lib/class/lessons'
import { CLASS_CODE, CLASS_KEY, classTitle, MAX_LESSONS, MAX_STUDENTS, studentName, type ClassView, type LessonReview, type LessonView, type OpenLesson, type ResultView } from '../../lib/class/model'
import type { ClassRow, ClassStore, LessonRow } from './store'

const DAY = 24 * 3600_000
export const KEEP_IDLE_DAYS = 400
/** classes one browser may make in a day */
export const MAKE_PER_DAY = 10

export interface ClassDeps {
  store: ClassStore
  now?: () => number
  /** a number in [0, 1) */
  chance?: () => number
  /** a fresh teacher's key */
  newKey?: () => string
}

const hash = (key: string) => createHash('sha256').update(key).digest('hex')
const sameHash = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))

export function createClasses({ store, now = Date.now, chance = Math.random, newKey = () => randomBytes(32).toString('base64url') }: ClassDeps) {
  const newCode = () => Array.from({ length: 7 }, () => CODE_ALPHABET[Math.floor(chance() * CODE_ALPHABET.length)]).join('')
  const playerOf = (player: unknown): string => {
    if (typeof player !== 'string' || !PLAYER_KEY.test(player)) throw new AppError('invalid_input')
    return player
  }
  const find = async (code: unknown): Promise<ClassRow> => {
    if (typeof code !== 'string' || !CLASS_CODE.test(code)) throw new AppError('not_found')
    const c = await store.byCode(code)
    if (!c) throw new AppError('not_found')
    return c
  }
  const holdsKey = (c: ClassRow, key: unknown) => typeof key === 'string' && CLASS_KEY.test(key) && sameHash(hash(key), c.keyHash)
  const teacherOf = async (code: unknown, key: unknown): Promise<ClassRow> => {
    const c = await find(code)
    if (!holdsKey(c, key)) throw new AppError('forbidden')
    return c
  }
  const lessonView = (l: LessonRow): LessonView => ({ id: l.id, topic: l.topic as Topic, title: topicTitle(l.topic as Topic), href: topicHref(l.topic as Topic), questions: lessonQuestions(l.topic as Topic, l.seed).length })

  async function view(c: ClassRow, player: string | null, teacher: boolean): Promise<ClassView> {
    const [lessons, students, results] = await Promise.all([store.lessons(c.code), store.students(c.code), store.results(c.code)])
    const of = (studentId: number) => Object.fromEntries(results.filter((r) => r.studentId === studentId).map((r) => [r.lessonId, { first: r.first, best: r.best, total: r.total, tries: r.tries } satisfies ResultView]))
    const me = player ? students.find((s) => s.player === player) ?? null : null
    return {
      code: c.code, title: c.title, teacher: c.teacher, lessons: lessons.map(lessonView), students: students.length,
      me: me ? { name: me.name, results: of(me.id) } : null,
      table: teacher ? students.map((s) => ({ id: s.id, name: s.name, joinedAt: s.joinedAt, results: of(s.id) })).sort((a, b) => a.name.localeCompare(b.name, 'fa')) : null,
    }
  }
  const member = async (c: ClassRow, player: string) => {
    const s = (await store.students(c.code)).find((x) => x.player === player)
    if (!s) throw new AppError('forbidden')
    return s
  }
  const lessonOf = async (c: ClassRow, id: unknown) => {
    const l = (await store.lessons(c.code)).find((x) => x.id === Number(id))
    if (!l) throw new AppError('not_found')
    return l
  }

  return {
    /** A new class. The key is returned here and never again. */
    async make(input: { player: unknown; title: unknown; teacher?: unknown }): Promise<{ code: string; key: string; view: ClassView }> {
      const maker = playerOf(input.player)
      const title = classTitle(input.title)
      if (!title) throw new AppError('invalid_input')
      const t = now()
      if (await store.madeSince(maker, t - DAY) >= MAKE_PER_DAY) throw new AppError('too_many_requests')
      const key = newKey()
      let code = newCode()
      for (let i = 0; !(await store.insertClass({ code, keyHash: hash(key), title, teacher: studentName(input.teacher), maker, now: t })); i++) {
        if (i >= 5) throw new AppError('too_many_requests')
        code = newCode()
      }
      return { code, key, view: await view((await store.byCode(code))!, null, true) }
    },

    /** The class as this browser may see it: with the table for the holder of the key. A wrong key is refused. */
    async get(input: { code: unknown; player?: unknown; key?: unknown }): Promise<ClassView> {
      const c = await find(input.code)
      if (input.key != null && !holdsKey(c, input.key)) throw new AppError('forbidden')
      const player = typeof input.player === 'string' && PLAYER_KEY.test(input.player) ? input.player : null
      return view(c, player, input.key != null)
    },

    /** A student comes in, or changes the name they came in with. */
    async join(input: { code: unknown; player: unknown; name: unknown }): Promise<ClassView> {
      const player = playerOf(input.player)
      const c = await find(input.code)
      const name = studentName(input.name)
      if (!name) throw new AppError('invalid_input')
      const students = await store.students(c.code)
      if (!students.some((s) => s.player === player) && students.length >= MAX_STUDENTS) throw new AppError('game_closed')
      await store.join(c.code, player, name, now())
      await store.touch(c.code, now())
      return view(c, player, false)
    },

    async addLesson(input: { code: unknown; key: unknown; topic: unknown }): Promise<ClassView> {
      const c = await teacherOf(input.code, input.key)
      if (!isTopic(input.topic)) throw new AppError('invalid_input')
      if ((await store.lessons(c.code)).length >= MAX_LESSONS) throw new AppError('too_many_requests')
      await store.addLesson(c.code, input.topic, 1 + Math.floor(chance() * 0x7ffffffe), now())
      await store.touch(c.code, now())
      return view(c, null, true)
    },
    async removeLesson(input: { code: unknown; key: unknown; lesson: unknown }): Promise<ClassView> {
      const c = await teacherOf(input.code, input.key)
      await store.removeLesson(c.code, Number(input.lesson))
      return view(c, null, true)
    },
    async removeStudent(input: { code: unknown; key: unknown; student: unknown }): Promise<ClassView> {
      const c = await teacherOf(input.code, input.key)
      await store.removeStudent(c.code, Number(input.student))
      return view(c, null, true)
    },
    async rename(input: { code: unknown; key: unknown; title: unknown; teacher?: unknown }): Promise<ClassView> {
      const c = await teacherOf(input.code, input.key)
      const title = classTitle(input.title)
      if (!title) throw new AppError('invalid_input')
      await store.rename(c.code, title, studentName(input.teacher))
      return view((await store.byCode(c.code))!, null, true)
    },
    async remove(input: { code: unknown; key: unknown }): Promise<{ gone: true }> {
      const c = await teacherOf(input.code, input.key)
      await store.deleteClass(c.code)
      return { gone: true }
    },

    /** A lesson's questions, without their answers: for a student of the class, or the teacher looking at it. */
    async lesson(input: { code: unknown; player?: unknown; key?: unknown; lesson: unknown }): Promise<OpenLesson> {
      const c = await find(input.code)
      if (!holdsKey(c, input.key)) await member(c, playerOf(input.player))
      const l = await lessonOf(c, input.lesson)
      return { id: l.id, title: topicTitle(l.topic as Topic), href: topicHref(l.topic as Topic), questions: lessonQuestions(l.topic as Topic, l.seed).map((q) => ({ q: q.q, options: q.options })) }
    },

    /** A student's answers. The server counts; the first try is the one the table shows. */
    async submit(input: { code: unknown; player: unknown; lesson: unknown; picks: unknown }): Promise<LessonReview> {
      const c = await find(input.code)
      const s = await member(c, playerOf(input.player))
      const l = await lessonOf(c, input.lesson)
      const qs = lessonQuestions(l.topic as Topic, l.seed)
      const picks = cleanLessonPicks(qs.length, input.picks)
      if (!picks) throw new AppError('invalid_input')
      const score = lessonScore(qs, picks)
      await store.record(l.id, s.id, score, qs.length, now())
      await store.touch(c.code, now())
      const r = (await store.results(c.code)).find((x) => x.lessonId === l.id && x.studentId === s.id)!
      return {
        score, total: qs.length, counted: r.tries === 1,
        result: { first: r.first, best: r.best, total: r.total, tries: r.tries },
        review: qs.map((q, i) => ({ q: q.q, options: q.options, answer: q.answer, pick: picks[i], fact: q.fact, href: q.href })),
      }
    },

    /** what the invitation card may show */
    async card(code: unknown): Promise<{ title: string; teacher: string | null; lessons: number } | null> {
      try { const c = await find(code); return { title: c.title, teacher: c.teacher, lessons: (await store.lessons(c.code)).length } } catch { return null }
    },

    sweep: () => store.deleteIdleBefore(now() - KEEP_IDLE_DAYS * DAY),
  }
}
export type Classes = ReturnType<typeof createClasses>
