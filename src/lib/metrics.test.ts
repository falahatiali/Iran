import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

test('docs/analytics.md documents every typed measurement event', () => {
  const src = fs.readFileSync(path.resolve(import.meta.dirname, 'metrics.ts'), 'utf8')
  const doc = fs.readFileSync(path.resolve(import.meta.dirname, '../../docs/analytics.md'), 'utf8')
  const block = src.slice(src.indexOf('export interface MetricEvents'), src.indexOf('export type MetricName'))
  const names = [...block.matchAll(/^\s+(\w+): \{/gm)].map((m) => m[1])
  assert.ok(names.length >= 10)
  for (const n of names) assert.ok(doc.includes(`\`${n}\``), `docs/analytics.md misses ${n}`)
})

test('the code sends every typed event somewhere', () => {
  const root = path.resolve(import.meta.dirname, '..')
  const files: string[] = []
  const walk = (d: string) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.tsx?$/.test(f.name) && !f.name.endsWith('.test.ts')) files.push(p) } }
  walk(root)
  const all = files.map((f) => fs.readFileSync(f, 'utf8')).join('\n')
  const src = fs.readFileSync(path.resolve(import.meta.dirname, 'metrics.ts'), 'utf8')
  const block = src.slice(src.indexOf('export interface MetricEvents'), src.indexOf('export type MetricName'))
  for (const [, n] of block.matchAll(/^\s+(\w+): \{/gm)) assert.match(all, new RegExp(`trackEvent\\('${n}'`), `${n} is never sent`)
})
