import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { FIRST_STOP_STAMP, PATH_IDS, PATHS, isPathId, pathProgress } from './caravanPaths'
import { SPECIAL_STAMPS } from '../passport/stamps'

const ROUTES = path.resolve(import.meta.dirname, '../../routes')
/** does a route file serve this href? (exact file, index, or a $param segment) */
function routed(href: string): boolean {
  const segs = href.split('#')[0].split('/').filter(Boolean)
  let dir = ROUTES
  for (let i = 0; i < segs.length; i++) {
    const last = i === segs.length - 1
    const names = fs.readdirSync(dir)
    const param = names.find((n) => n.startsWith('$'))
    if (last) {
      if (names.includes(`${segs[i]}.tsx`) || fs.existsSync(path.join(dir, segs[i], 'index.tsx'))) return true
      return !!param && param.endsWith('.tsx')
    }
    if (names.includes(segs[i]) && fs.statSync(path.join(dir, segs[i])).isDirectory()) dir = path.join(dir, segs[i])
    else if (param && !param.endsWith('.tsx')) dir = path.join(dir, param)
    else return false
  }
  return fs.existsSync(path.join(dir, 'index.tsx'))
}

const PERSIAN_ONLY = /[يك]/ // Arabic yeh and kaf must not appear
const LATIN_DIGITS = /[0-9]/

test('three paths, in order, each with a real first stop and stops that are site pages', () => {
  assert.deepEqual(Object.keys(PATHS), [...PATH_IDS])
  for (const id of PATH_IDS) {
    const p = PATHS[id]
    assert.equal(p.id, id)
    assert.ok(p.stops.length >= 5, `${id} has ${p.stops.length} stops`)
    assert.equal(new Set(p.stops.map((s) => s.href)).size, p.stops.length, `${id}: a stop repeats`)
    for (const s of p.stops) assert.ok(routed(s.href), `${id}: no route for ${s.href}`)
    const f = p.first
    assert.ok(f.story.length >= 3 && f.story.length <= 4, `${id}: the story is 3–4 sentences`)
    assert.ok(f.sources.length >= 1, `${id}: no source`)
    assert.equal(f.question.options.length, 3)
    assert.ok([0, 1, 2].includes(f.question.answer))
  }
})

test('the Persian text keeps the house style: Persian ی and ک, Persian digits, «ـهٔ», no space before ، or .', () => {
  for (const id of PATH_IDS) {
    const p = PATHS[id]
    const texts = [p.title, p.tagline, ...p.stops.map((s) => s.title), p.first.title, p.first.when, ...p.first.story, p.first.question.prompt, ...p.first.question.options, p.first.question.explain]
    for (const t of texts) {
      assert.doesNotMatch(t, PERSIAN_ONLY, t)
      assert.doesNotMatch(t, LATIN_DIGITS, t)
      assert.doesNotMatch(t, /ه‌ی(\s|$)/, `${t}: write «ـهٔ»`)
      assert.doesNotMatch(t, / [،.]/, `${t}: space before punctuation`)
    }
  }
})

test('the first-stop stamp is a real passport stamp', () => {
  assert.ok((SPECIAL_STAMPS as readonly string[]).includes(FIRST_STOP_STAMP))
})

test('progress counts opened stops and points at the first one not yet opened', () => {
  const p = PATHS.kings
  const seen = new Set([p.stops[0].href, p.stops[2].href])
  const r = pathProgress(p, (h) => seen.has(h))
  assert.equal(r.done, 2)
  assert.equal(r.nextIndex, 1)
  assert.equal(r.next?.href, p.stops[1].href)
  assert.equal(pathProgress(p, () => true).next, null)
  assert.equal(isPathId('kings'), true)
  assert.equal(isPathId('__proto__'), false)
})
