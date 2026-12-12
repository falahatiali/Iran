import assert from 'node:assert/strict'
import { test } from 'node:test'
import { packUrls, parsePocket } from './pocket'

test('parsePocket keeps good packs and drops the rest', () => {
  assert.deepEqual(parsePocket(null), { v: 1, packs: {} })
  assert.deepEqual(parsePocket('{not json'), { v: 1, packs: {} })
  assert.deepEqual(parsePocket('{"v":2,"packs":{}}'), { v: 1, packs: {} })
  const s = parsePocket(JSON.stringify({ v: 1, packs: { achaemenids: { at: 5, pages: 19 }, 'bad slug!': { at: 1, pages: 1 }, x: { at: 'no', pages: 1 } } }))
  assert.deepEqual(s.packs, { achaemenids: { at: 5, pages: 19 } })
})

test('packUrls lists the hub, the dynasty and its rulers, and stays bounded', () => {
  assert.deepEqual(packUrls('zands', ['karim-khan']), ['/pocket', '/dynasty/zands', '/king/karim-khan'])
  assert.equal(packUrls('x', Array.from({ length: 200 }, (_, i) => `r${i}`)).length, 60)
})
