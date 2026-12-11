import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { cardImage, pickForDay, spread } from '../lib/home/gateway'
import { getRepositories } from './db/factory'
import { buildGateway } from './homeApi'

test('the gateway counts what the data holds and links only real things', async () => {
  const g = await buildGateway()
  const repo = getRepositories()
  const [ds, rs, es] = await Promise.all([repo.dynasties.list(), repo.rulers.list(), repo.events.list()])
  assert.deepEqual([g.counts.dynasties, g.counts.rulers, g.counts.events], [ds.length, rs.length, es.length])
  assert.equal(g.dynasties.length, ds.length)
  assert.equal(g.dynasties.reduce((n, d) => n + d.rulers, 0), rs.length)
  assert.ok(g.dossiers.length >= 6)
  assert.equal(new Set(g.dossiers.map((d) => d.dynasty)).size, g.dossiers.length, 'one dossier per dynasty')
  for (const card of [...g.dossiers.map((d) => d.photo), ...g.civilizations.map((c) => c.photo!), ...g.festivals.map((f) => f.photo!)]) {
    assert.ok(card.credit.includes('،'), `credit for ${card.src}`)
    if (card.src.startsWith('/')) assert.ok(existsSync(`public${card.src}`), card.src)
    else assert.match(card.src, /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/thumb\//)
  }
  const years = g.events.map((e) => e.year)
  assert.deepEqual(years, [...years].sort((a, b) => a - b))
  assert.ok(years.every((y) => y < 1950))
  assert.ok(g.cities.length && g.names.length && g.books.length && g.stories.length && g.journeys.length)
})

test('spread keeps order and both ends; pickForDay is stable for a day', () => {
  assert.deepEqual(spread([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), [1, 5, 9])
  assert.deepEqual(spread([1, 2], 5), [1, 2])
  assert.equal(pickForDay(['a', 'b', 'c'], '2026-12-11'), pickForDay(['a', 'b', 'c'], '2026-12-11'))
  assert.equal(pickForDay([], 'x'), undefined)
})

test('cardImage asks Commons for a thumbnail, and leaves local files alone', () => {
  const c = 'https://upload.wikimedia.org/wikipedia/commons/'
  assert.equal(cardImage(`${c}a/af/X_Y.jpg`), `${c}thumb/a/af/X_Y.jpg/500px-X_Y.jpg`)
  assert.equal(cardImage(`${c}thumb/5/5b/Coin.jpg/960px-Coin.jpg`), `${c}thumb/5/5b/Coin.jpg/500px-Coin.jpg`)
  assert.equal(cardImage(`${c}1/12/Map.svg`), `${c}thumb/1/12/Map.svg/500px-Map.svg.png`)
  assert.equal(cardImage('/media/cyrus/tomb.webp'), '/media/cyrus/tomb.webp')
})
