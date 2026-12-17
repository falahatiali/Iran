/* HTTP edge of «کلاس من». No account on either side: a student is a random key the browser keeps, and the teacher
 * holds the class's secret key (sent in the request body, never in an address). The rules live in
 * ./class/service.ts; the feature opens its own handle on the readers' database. */
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { commentsDbUrl, openStore } from './comments/storage/sqlite/client'
import { checkCsrf, v, type Fail } from './http'
import { createLogger, describeError } from './log'
import { createClasses, type Classes } from './class/service'
import { classStore } from './class/store'

const log = createLogger('class')

let classesPromise: Promise<Classes> | null = null
export function classes(): Promise<Classes> {
  classesPromise ??= (async () => {
    const c = createClasses({ store: classStore(await openStore(commentsDbUrl())) })
    const sweep = () => c.sweep().catch((e) => log.warn('class sweep failed', describeError(e)))
    void sweep()
    setInterval(() => { void sweep() }, 24 * 3600_000).unref?.()
    return c
  })()
  classesPromise.catch(() => { classesPromise = null })
  return classesPromise
}

async function answer<T>(fn: (c: Classes) => Promise<T>): Promise<({ ok: true; data: T }) | Fail> {
  try {
    return { ok: true, data: await fn(await classes()) }
  } catch (e) {
    if (e instanceof AppError) return { ok: false, error: e.code }
    log.error('class call failed', describeError(e))
    return { ok: false, error: 'server' }
  }
}

export const getClass = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; player?: string; key?: string }>())
  .handler(({ data }) => answer((c) => c.get(data)))
export const makeClass = createServerFn({ method: 'POST' })
  .validator(v<{ player: string; title: string; teacher?: string }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.make(data)) })
export const joinClass = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; player: string; name: string }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.join(data)) })
export const addClassLesson = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; key: string; topic: string }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.addLesson(data)) })
export const removeClassLesson = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; key: string; lesson: number }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.removeLesson(data)) })
export const removeClassStudent = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; key: string; student: number }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.removeStudent(data)) })
export const renameClass = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; key: string; title: string; teacher?: string }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.rename(data)) })
export const deleteClass = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; key: string }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.remove(data)) })
export const getClassLesson = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; player?: string; key?: string; lesson: number }>())
  .handler(({ data }) => answer((c) => c.lesson(data)))
export const submitClassLesson = createServerFn({ method: 'POST' })
  .validator(v<{ code: string; player: string; lesson: number; picks: number[] }>())
  .handler(({ data }) => { checkCsrf(); return answer((c) => c.submit(data)) })
