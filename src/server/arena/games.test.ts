import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore } from '../comments/storage/sqlite/client'
import { createArena } from './service'
import { arenaStore } from './store'
import type { MorrisState } from '../../lib/morris/rules'
import type { MoshaerehState } from '../../lib/moshaereh/rules'
import { getMoshaerehCorpus } from '../moshaereh/corpus'

async function setup() {
  const db = await openStore(':memory:')
  await db.run(`INSERT INTO users (id, email, display_name, created_at) VALUES (1, 'a@test.ir', 'آرش', 1), (2, 'b@test.ir', 'سارا', 1)`)
  let clock = 1_700_000_000_000
  const arena = createArena({ store: arenaStore(db), now: () => clock, chance: () => 0.2, unlimited: true })
  return { arena, db, advance: (ms: number) => { clock += ms } }
}

test('arena supports Twelve Men Morris: friend invite link, legal moves, and bot play', async () => {
  const { arena } = await setup()
  const u1 = { id: 1, displayName: 'آرش' }
  const u2 = { id: 2, displayName: 'سارا' }

  const created = await arena.create(u1, { game: 'morris', mode: 'friend' })
  assert.equal(created.game, 'morris')
  assert.equal(created.status, 'waiting')

  const joined = await arena.join(u2, created.code)
  assert.equal(joined.status, 'playing')
  assert.equal(joined.seat, 1)

  const after0 = await arena.act(u1, created.code, { type: 'place', to: 0 })
  const st0 = after0.state as unknown as MorrisState
  assert.equal(st0.board[0], 0)
  assert.equal(st0.turn, 1)

  // Bot table plays back automatically
  const botTable = await arena.create(u1, { game: 'morris', mode: 'bot', level: 2 })
  const afterBot = await arena.act(u1, botTable.code, { type: 'place', to: 8 })
  const stBot = afterBot.state as unknown as MorrisState
  assert.equal(stBot.board[8], 0)
  assert.equal(stBot.inHand[1], 11)
  assert.equal(stBot.turn, 0)
})

test('arena supports Live Moshaereh: server verse validation, bot reply, and 30s turn timeout', async () => {
  const { arena, advance } = await setup()
  const u1 = { id: 1, displayName: 'آرش' }
  const u2 = { id: 2, displayName: 'سارا' }
  const corpus = getMoshaerehCorpus()

  const created = await arena.create(u1, { game: 'moshaereh', mode: 'friend' })
  const joined = await arena.join(u2, created.code)
  const st = joined.state as unknown as MoshaerehState
  assert.equal(st.phase, 'play')
  assert.ok(st.turnDeadline > 0)

  // Valid verse by seat 0 advances turn
  const allowed = st.fallbackLetter ? [st.requiredLetter, st.fallbackLetter] : [st.requiredLetter]
  const pick = corpus.suggest(allowed, new Set(st.usedIds), 1, () => 0.1)[0]
  assert.ok(pick)
  const afterPlay = await arena.act(u1, created.code, { type: 'play', text: pick.a + ' ' + pick.b })
  const st1 = afterPlay.state as unknown as MoshaerehState
  assert.equal(st1.turn, 1)
  assert.equal(st1.scores[0], 1)

  // Advance 35 seconds -> seat 1 times out automatically on view/settle and loses 1 life
  advance(35_000)
  const afterTimeout = await arena.view(u1, created.code)
  const st2 = afterTimeout.state as unknown as MoshaerehState
  assert.equal(st2.lives[1], 2)
  assert.equal(st2.turn, 0)

  // Bot match replies with a valid verse
  const botGame = await arena.create(u1, { game: 'moshaereh', mode: 'bot', level: 2 })
  const bst0 = botGame.state as unknown as MoshaerehState
  const bAllowed = bst0.fallbackLetter ? [bst0.requiredLetter, bst0.fallbackLetter] : [bst0.requiredLetter]
  const bPick = corpus.suggest(bAllowed, new Set(bst0.usedIds), 1, () => 0.3)[0]
  const afterBot = await arena.act(u1, botGame.code, { type: 'play', verseId: bPick.id })
  const bst1 = afterBot.state as unknown as MoshaerehState
  assert.equal(bst1.scores[0], 1)
  assert.equal(bst1.scores[1], 1)
  assert.equal(bst1.turn, 0)
})
