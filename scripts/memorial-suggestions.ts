/* Review the Dey 1404 memorial suggestions. Nothing is ever published by code: a reviewer reads each
 * one, checks its source, and adds what holds up to src/data/dey1404 by hand in a normal commit.
 *   npx tsx scripts/memorial-suggestions.ts list [pending|reviewed|rejected|all]
 *   npx tsx scripts/memorial-suggestions.ts reviewed <id>   (read and handled)
 *   npx tsx scripts/memorial-suggestions.ts reject <id>
 * Uses ENGAGE_DATABASE_URL, or engage.db next to DATABASE_URL. */
import { engageDbUrl, sqliteRepo } from '../src/server/memorial/sqlite'
import type { SuggestionStatus } from '../src/server/memorial/types'

async function main() {
  const [cmd = 'list', arg = 'pending'] = process.argv.slice(2)
  const repo = await sqliteRepo(engageDbUrl())
  if (cmd === 'list') {
    const rows = await repo.suggestions.list(arg === 'all' ? undefined : (arg as SuggestionStatus))
    for (const r of rows) {
      console.log(`#${r.id} [${r.status}] ${new Date(r.createdAt).toISOString()} ${r.kind}${r.personId ? ` person=${r.personId}` : ''} page=${r.page}`)
      if (r.sourceUrl) console.log(`  source: ${r.sourceUrl}`)
      console.log(`  ${r.body.replace(/\n/g, '\n  ')}\n`)
    }
    console.log(`${rows.length} suggestion(s)`)
  } else if (cmd === 'reviewed' || cmd === 'reject') {
    const ok = await repo.suggestions.setStatus(Number(arg), cmd === 'reject' ? 'rejected' : 'reviewed', Date.now())
    console.log(ok ? 'updated' : 'no such id')
  } else {
    console.log('usage: list [status] | reviewed <id> | reject <id>')
    process.exit(1)
  }
}
main().catch((e) => { console.error(e); process.exit(1) })
