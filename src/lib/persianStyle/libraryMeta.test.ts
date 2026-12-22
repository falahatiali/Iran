import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { khamsehSectionDescription, masnaviSectionDescription, saadiGhazalDescription, shamsGhazalDescription } from './libraryMeta'
import { khamsehBookMeta } from '../../data/library/khamseh'

const lib = path.resolve(import.meta.dirname, '../../data/library')
type Poem = { n: number; d?: number; g?: number; title?: string; bayts?: { l: string[] }[] }
function poems(dir: string): Poem[] {
  return fs.readdirSync(path.join(lib, dir)).filter((f) => f.endsWith('.json')).flatMap((f) => {
    const body = JSON.parse(fs.readFileSync(path.join(lib, dir, f), 'utf8')) as Poem | Record<string, Poem>
    return 'n' in body && typeof body.n === 'number' ? [body as Poem] : Object.values(body as Record<string, Poem>)
  })
}
const first = (p: Poem) => p.bayts?.[0]?.l[0] ?? ''

// Builders throw when no candidate fits 120–155 characters, so building every page's description is the check.
test('every Divan-e Shams ghazal has a meta description that fits a search result whole', () => {
  const all = poems('shams/text/chunks')
  assert.equal(all.length, 3230)
  for (const g of all) shamsGhazalDescription(g.n, first(g))
})

test('every Saadi ghazal has a meta description that fits a search result whole', () => {
  const all = poems('ghazaliyat/text/ghazals')
  assert.ok(all.length > 600)
  for (const g of all) saadiGhazalDescription(g.n, first(g))
})

test('every Masnavi section has a meta description that fits a search result whole', () => {
  const all = poems('masnavi/text/chunks')
  assert.ok(all.length > 900)
  for (const s of all) masnaviSectionDescription(s.d!, s.n, s.title!)
})

test('every Khamseh section has a meta description that fits a search result whole', () => {
  const all = poems('khamseh/text/chunks')
  assert.equal(all.length, 378)
  for (const s of all) khamsehSectionDescription(s.g!, khamsehBookMeta(s.g!)?.title ?? 'خمسهٔ نظامی', s.n, s.title!)
})
