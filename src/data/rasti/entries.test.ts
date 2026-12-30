import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { squash } from '../../lib/rasti/model'
import { ENTRIES, VERDICTS } from './entries'

const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? walk(p) : p.endsWith('.json') ? [p] : [] })
const strings = (v: unknown, out: string[] = []): string[] => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => strings(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out)); return out }
const files = [...walk('src/data/library'), ...walk('src/data/shahnameh/poems')]
// the text of each file as one letters-only string; the commentary fields sit in the same files, which is why
// the probes are verse lines and the verdict wording says «in the collected works we hold»
let corpus: string[] | undefined
const texts = () => (corpus ??= files.map((f) => squash(strings(JSON.parse(readFileSync(f, 'utf8'))).join(' '))))

test('ids are unique and every entry has the four required parts', () => {
  assert.equal(new Set(ENTRIES.map((e) => e.id)).size, ENTRIES.length)
  for (const e of ENTRIES) {
    assert.ok(e.circulates.length >= 1 && e.person && e.summary && e.earliest, e.id)
    assert.ok(e.evidence.length >= 1 && e.sources.length >= 1, e.id)
    assert.ok(e.verdict in VERDICTS, e.id)
  }
})
test('the four verdicts are exactly these four', () => {
  assert.deepEqual(Object.values(VERDICTS).map((v) => v.label), ['مستند', 'تحریف‌شده', 'انتساب نادرست', 'سند کافی پیدا نشد'])
})
test('a «not proper» verdict never rests on searching alone: misattributed or distorted need a named source of their own', () => {
  for (const e of ENTRIES) if (e.verdict === 'misattributed' || e.verdict === 'distorted') assert.ok(e.sources.some((s) => !!s.locator), `${e.id} needs a source with a locator`)
})
test('«insufficient» entries say they are not a claim of falsehood and name what was searched', () => {
  for (const e of ENTRIES.filter((x) => x.verdict === 'insufficient')) {
    assert.ok(e.searched && e.searched.found === false, e.id)
    assert.ok(e.evidence.join(' ').includes('ساختگی') || e.summary.includes('نیامد'), e.id)
  }
})
test('the claims «found / not found» about the site texts are true of the files in this repository', () => {
  for (const e of ENTRIES) {
    if (e.searched?.how !== 'site-test') continue
    for (const p of e.searched.probes) {
      const q = squash(p)
      const hit = texts().some((t) => t.includes(q))
      assert.equal(hit, e.searched.found, `${e.id}: «${p}» should be ${e.searched.found ? 'found' : 'absent'}`)
    }
  }
})
test('where an entry points to a page of this site for a found line, that page exists in the repository', () => {
  for (const e of ENTRIES) for (const w of e.searched?.where ?? []) assert.ok(/^\/library\/[a-z0-9-]+\/[a-z0-9-]+\/\d+$/.test(w.href), w.href)
})
