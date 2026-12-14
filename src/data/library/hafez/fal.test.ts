import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { GHAZAL_COUNT } from './paths'
import type { FalReading, Ghazal } from './types'

const read = <T,>(rel: string) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, rel), 'utf8')) as T

test("every ghazal has the site's own reading: one entry per bayt, and a fal message", () => {
  for (let n = 1; n <= GHAZAL_COUNT; n++) {
    const g = read<Ghazal>(`text/ghazals/${n}.json`)
    const r = read<FalReading>(`fal/${n}.json`)
    assert.equal(r.n, n)
    assert.equal(r.bayts.length, g.bayts.length, `ghazal ${n}: one interpretation per bayt`)
    assert.ok(r.title.trim().length > 3, `ghazal ${n}: title`)
    for (const t of [r.gist, r.fal, ...r.bayts]) assert.ok(t.trim().length > 20, `ghazal ${n}: no empty text`)
    assert.ok(r.fal.length < 900 && r.title.split(/\s+/).length <= 10, `ghazal ${n}: fal message and title stay short`)
  }
})
