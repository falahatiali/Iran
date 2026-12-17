/* The SQL of «کلاس من»: the only file that knows its four tables (migration c0032_class in the readers'
 * database). Times are epoch milliseconds. */
import type { Store } from '../comments/storage/sqlite/client'

type Row = Record<string, unknown>
export interface ClassRow { code: string; keyHash: string; title: string; teacher: string | null; createdAt: number }
export interface LessonRow { id: number; topic: string; seed: number }
export interface StudentRec { id: number; player: string; name: string; joinedAt: number }
export interface ResultRow { lessonId: number; studentId: number; first: number; best: number; total: number; tries: number }

export function classStore(db: Store) {
  return {
    /** false when the code is already taken */
    async insertClass(c: { code: string; keyHash: string; title: string; teacher: string | null; maker: string; now: number }): Promise<boolean> {
      return (await db.run('INSERT OR IGNORE INTO classes (code, key_hash, title, teacher, maker, created_at, touched_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [c.code, c.keyHash, c.title, c.teacher, c.maker, c.now, c.now])) > 0
    },
    async byCode(code: string): Promise<ClassRow | null> {
      const r = await db.get<Row>('SELECT * FROM classes WHERE code = ?', [code])
      return r ? { code: String(r.code), keyHash: String(r.key_hash), title: String(r.title), teacher: r.teacher == null ? null : String(r.teacher), createdAt: Number(r.created_at) } : null
    },
    async madeSince(maker: string, since: number): Promise<number> {
      return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM classes WHERE maker = ? AND created_at >= ?', [maker, since]))?.n ?? 0)
    },
    touch: (code: string, now: number) => db.run('UPDATE classes SET touched_at = ? WHERE code = ?', [now, code]),
    rename: (code: string, title: string, teacher: string | null) => db.run('UPDATE classes SET title = ?, teacher = ? WHERE code = ?', [title, teacher, code]),
    deleteClass: (code: string) => db.run('DELETE FROM classes WHERE code = ?', [code]),
    deleteIdleBefore: (before: number) => db.run('DELETE FROM classes WHERE touched_at < ?', [before]),

    async lessons(code: string): Promise<LessonRow[]> {
      return (await db.all<Row>('SELECT id, topic, seed FROM class_lessons WHERE code = ? ORDER BY id', [code])).map((r) => ({ id: Number(r.id), topic: String(r.topic), seed: Number(r.seed) }))
    },
    addLesson: (code: string, topic: string, seed: number, now: number) => db.run('INSERT INTO class_lessons (code, topic, seed, created_at) VALUES (?, ?, ?, ?)', [code, topic, seed, now]),
    removeLesson: (code: string, id: number) => db.run('DELETE FROM class_lessons WHERE code = ? AND id = ?', [code, id]),

    async students(code: string): Promise<StudentRec[]> {
      return (await db.all<Row>('SELECT id, player, name, joined_at FROM class_students WHERE code = ? ORDER BY id', [code])).map((r) => ({ id: Number(r.id), player: String(r.player), name: String(r.name), joinedAt: Number(r.joined_at) }))
    },
    /** joins, or changes the name of one who is already in */
    join: (code: string, player: string, name: string, now: number) => db.run('INSERT INTO class_students (code, player, name, joined_at) VALUES (?, ?, ?, ?) ON CONFLICT (code, player) DO UPDATE SET name = excluded.name', [code, player, name, now]),
    removeStudent: (code: string, id: number) => db.run('DELETE FROM class_students WHERE code = ? AND id = ?', [code, id]),

    async results(code: string): Promise<ResultRow[]> {
      return (await db.all<Row>('SELECT r.* FROM class_results r JOIN class_lessons l ON l.id = r.lesson_id WHERE l.code = ?', [code]))
        .map((r) => ({ lessonId: Number(r.lesson_id), studentId: Number(r.student_id), first: Number(r.first_score), best: Number(r.best_score), total: Number(r.total), tries: Number(r.tries) }))
    },
    /** the first try sets the score that counts; later tries only raise the best and the count */
    record: (lessonId: number, studentId: number, score: number, total: number, now: number) => db.run(
      `INSERT INTO class_results (lesson_id, student_id, first_score, best_score, total, tries, first_at, last_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)
       ON CONFLICT (lesson_id, student_id) DO UPDATE SET best_score = MAX(best_score, excluded.best_score), tries = tries + 1, last_at = excluded.last_at`,
      [lessonId, studentId, score, score, total, now, now]),
  }
}
export type ClassStore = ReturnType<typeof classStore>
