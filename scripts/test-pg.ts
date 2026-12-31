/* Runs the unit tests a second time with PostgreSQL as a third storage driver: `TEST_PG_URL=postgres://… npm run test:pg`.
 * The database it names must be a throwaway one: every test makes a schema `t_…` in it, and they are all dropped here
 * before and after the run. Without TEST_PG_URL it says so and stops. */
import { spawnSync } from 'node:child_process'
import pg from 'pg'

const url = process.env.TEST_PG_URL?.trim()
if (!url) { console.error('TEST_PG_URL is not set (for example postgres://postgres:test@127.0.0.1:55432/postgres)'); process.exit(2) }

async function sweep() {
  const c = new pg.Client({ connectionString: url })
  await c.connect()
  const r = await c.query("SELECT nspname FROM pg_namespace WHERE nspname LIKE 't\\_%' ESCAPE '\\'")
  for (const row of r.rows as { nspname: string }[]) await c.query(`DROP SCHEMA IF EXISTS "${row.nspname.replace(/"/g, '""')}" CASCADE`)
  await c.end()
  return r.rows.length
}

await sweep()
const files = process.argv.slice(2)
const run = spawnSync('npx', ['tsx', '--test', '--test-concurrency=4', ...(files.length ? files : ['src/server/**/*.test.ts'])], { stdio: 'inherit', env: { ...process.env, TEST_PG_URL: url } })
// second pass: the suites that hold a `Store` themselves, on PostgreSQL
const STORES = ['src/server/arena/*.test.ts', 'src/server/cup/*.test.ts', 'src/server/duel/*.test.ts', 'src/server/games/*.test.ts', 'src/server/campaigns/*.test.ts', 'src/server/memorial/*.test.ts', 'src/server/arash/*.test.ts']
const second = files.length ? { status: 0 } : spawnSync('npx', ['tsx', '--test', '--test-concurrency=4', ...STORES], { stdio: 'inherit', env: { ...process.env, TEST_PG_URL: url, TEST_PG_STORES: '1' } })
console.log(`dropped ${await sweep()} test schemas`)
process.exit(run.status || second.status || 0)
