import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PARTS, WALKS, SOURCES, HONEST, PLAN_LABEL, part } from '../../data/house/house'
import { stateAt } from './model'

test('the plan has only the parts the two articles give, each cited, inside the plan, none overlapping', () => {
  assert.deepEqual(PARTS.map((p) => p.id), ['wall', 'dalan', 'court', 'biruni', 'curtain', 'andarun', 'service', 'badgir', 'summer'])
  for (const p of PARTS) { assert.ok(p.cite in SOURCES && p.says.length > 20); const [x, y, w, h] = p.box; assert.ok(x >= 0 && y >= 0 && x + w <= 400 && y + h <= 300, p.id) }
  for (const a of PARTS) for (const b of PARTS) if (a.id < b.id) {
    const [ax, ay, aw, ah] = a.box, [bx, by, bw, bh] = b.box
    const apart = ax + aw <= bx || bx + bw <= ax || ay + ah <= by || by + bh <= ay
    if (!apart) assert.ok((a.id === 'badgir' && b.id === 'summer') || (a.id === 'summer' && b.id === 'badgir'), `${a.id} overlaps ${b.id}`)
  }
  for (const banned of ['هشتی', 'شاهنشین']) for (const p of PARTS) assert.ok(!p.name.includes(banned) && !p.says.includes(banned))
})
test('four walks; every step names a known part and a source; the plan says what it is', () => {
  assert.deepEqual(WALKS.map((w) => w.id), ['owner', 'guest-m', 'stranger', 'guest-w'])
  for (const w of WALKS) for (const s of w.steps) { assert.ok(part(s.part)); assert.ok(s.cite in SOURCES); assert.ok(s.text.length > 10) }
  assert.ok(PLAN_LABEL.includes('نه نقشهٔ دقیق یک خانهٔ خاص'))
  assert.ok(HONEST.includes('کم‌بضاعت'))
})
test('what each walk can reach: the male guest stops before the andarun, the stranger sees the wall only, the woman guest is in the andarun', () => {
  const g = WALKS[1], last = g.steps.length - 1
  assert.equal(stateAt(g, last).andarun, 'closed'); assert.equal(stateAt(g, last).curtain, 'closed'); assert.equal(stateAt(g, 2).biruni, 'now')
  const s = WALKS[2]
  assert.equal(stateAt(s, 0).wall, 'now'); assert.equal(stateAt(s, 0).court, 'closed'); assert.equal(stateAt(s, 0).biruni, 'closed')
  const w = WALKS[3]
  assert.equal(stateAt(w, 1).andarun, 'now'); assert.equal(stateAt(w, 1).curtain, 'seen'); assert.equal(stateAt(w, 1).biruni, 'none')
  const o = WALKS[0]
  assert.equal(stateAt(o, o.steps.length - 1).summer, 'now'); assert.equal(stateAt(o, 3).wall, 'seen')
})
