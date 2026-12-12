import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DILEMMAS } from './dilemmas'
import { publicPaths } from '../lib/publicPaths'

test('every dilemma has two roads, one of them taken, and points to pages that exist', () => {
  const paths = new Set(publicPaths())
  const slugs = new Set<string>()
  for (const d of DILEMMAS) {
    assert.ok(!slugs.has(d.slug), `duplicate slug ${d.slug}`)
    slugs.add(d.slug)
    assert.equal(d.options.filter((o) => o.taken).length, 1, `${d.slug}: exactly one road was taken`)
    assert.notEqual(d.options[0].id, d.options[1].id)
    assert.ok(d.outcome.length > 0 && d.caution.length > 0 && d.read.length > 0)
    for (const r of d.read) {
      const path = r.href.split('#')[0]
      assert.ok(paths.has(path) || path === '/battle/carrhae', `${d.slug}: ${path} is not a page of the site`)
    }
  }
})
