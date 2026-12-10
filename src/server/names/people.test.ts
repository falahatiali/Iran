import assert from 'node:assert/strict'
import test from 'node:test'
import { peopleNamed } from './people'

test('rulers, Shahnameh characters and notables are found by their first name, every spelling', () => {
  const p = peopleNamed(['کوروش', 'کورش'])
  assert.ok(p.rulers.some((r) => r.href === '/king/cyrus-the-great' || r.name.startsWith('کوروش')))
  assert.ok(p.rulers.every((r) => r.href.startsWith('/king/')))
  const s = peopleNamed(['سیاوش'])
  assert.ok(s.shahnameh.some((c) => c.href === '/shahnameh/siyavash'))
})

test('a name outside the dataset still finds the people who bore it', () => {
  const p = peopleNamed(['مریم'])
  assert.ok(p.notables.length > 0)
  assert.ok(p.notables.every((n) => n.external && n.href.startsWith('https://fa.wikipedia.org/wiki/')))
  assert.ok(p.notables.length <= 12)
})

test('no one, and no error, for a name nobody bore', () => {
  assert.deepEqual(peopleNamed(['قزلقورتک']), { rulers: [], shahnameh: [], notables: [] })
  assert.deepEqual(peopleNamed(['']), { rulers: [], shahnameh: [], notables: [] })
})

test('the rulers the birthday page does not list as reigning are not listed here either', () => {
  assert.ok(peopleNamed(['روح‌الله', 'علی']).rulers.every((r) => !r.note.startsWith('جمهوری اسلامی')))
})
