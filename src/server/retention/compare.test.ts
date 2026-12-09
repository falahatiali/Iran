import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compareColumns } from './compare'

test('one column per person, in order, with the day\'s sourced entries and their sources', async () => {
  const cols = await compareColumns([{ name: 'علی', m: 5, d: 28 }, { name: 'سارا', m: 1, d: 1 }], { y: 1405, m: 9, d: 18 })
  assert.deepEqual(cols.map((c) => [c.name, c.key]), [['علی', '05-28'], ['سارا', '01-01']])
  for (const c of cols) {
    assert.ok(c.events.length <= 3)
    for (const e of c.events) assert.ok(e.sources.length > 0 && e.href.startsWith('/'))
  }
  assert.equal(cols[1].festival?.slug, 'nowruz')
})
