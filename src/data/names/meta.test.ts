import assert from 'node:assert/strict'
import test from 'node:test'
import { names } from '.'
import { nameDescription } from './meta'
import { peopleNamed } from '../../server/names/people'
import { metaDescriptionProblem } from '../../lib/persianStyle/meta'

test('every name page has a meta description that fits a search result whole', () => {
  const problems = names.flatMap((n) => {
    const text = nameDescription(n, peopleNamed([n.name, ...n.variants]))
    const p = metaDescriptionProblem(text)
    return p ? [`${n.slug}: ${p} — ${text}`] : []
  })
  assert.deepEqual(problems, [])
})
