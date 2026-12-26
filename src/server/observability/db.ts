/* The one seam between the database code and the telemetry. This file imports nothing, because the files that call it
 * (db/pg.ts, db/sqlite.ts) are also read by the browser build; the telemetry itself (./telemetry.ts, Node only) puts
 * a hook here when it starts. With no hook, `traced` is one property lookup and a call. */

export type DbSystem = 'sqlite' | 'postgresql'
/** starts timing one statement; the returned function ends it (with the error, if it failed) */
export type DbHook = (system: DbSystem, sql: string) => (error?: unknown) => void

const KEY = Symbol.for('iiraan.observability.db')
const holder = globalThis as unknown as Record<symbol, DbHook | undefined>

export function setDbHook(hook: DbHook | null): void {
  if (hook) holder[KEY] = hook
  else delete holder[KEY]
}

export function traced<T>(system: DbSystem, sql: string, run: () => Promise<T>): Promise<T> {
  const hook = holder[KEY]
  if (!hook) return run()
  let end: (error?: unknown) => void
  try { end = hook(system, sql) } catch { return run() }
  return run().then(
    (v) => { try { end() } catch { /* telemetry must not break a query */ } return v },
    (e: unknown) => { try { end(e) } catch { /* nor may it hide the real error */ } throw e },
  )
}

/** "SELECT" / "INSERT" / ... and the first table, from the SQL's own words; never its values */
export function describeSql(sql: string): { op: string; table?: string } {
  const s = sql.trimStart().replace(/\s+/g, ' ')
  const op = (/^(\w+)/.exec(s)?.[1] ?? 'other').toLowerCase()
  const m = /\b(?:from|into|update|join)\s+"?([a-z_][a-z0-9_.]*)"?/i.exec(s)
  return { op: ['select', 'insert', 'update', 'delete', 'with', 'begin', 'commit', 'create', 'pragma'].includes(op) ? op : 'other', ...(m ? { table: m[1]!.toLowerCase() } : {}) }
}
