import assert from 'node:assert/strict'
import { test } from 'node:test'
import { passportCards } from './og'
import { passportSharePath } from '../../lib/passport/share'
import { dynastyCount } from '../../lib/passport/catalog'
import { passportCatalog } from './catalog'

test('a card for the page and one for every count a share link can carry', () => {
  const cards = passportCards()
  const total = dynastyCount(passportCatalog())
  assert.equal(cards.length, total + 2)
  assert.ok(cards.every((c) => c.kind === 'passport'))
  assert.deepEqual(cards.slice(1).map((c) => c.id), Array.from({ length: total + 1 }, (_, i) => String(i)))
  for (const c of cards.slice(1)) assert.equal(passportSharePath(Number(c.id)), `/passport/s/${c.id}`)
})
