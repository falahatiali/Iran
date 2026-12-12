import assert from 'node:assert/strict'
import { test } from 'node:test'

import { DILEMMAS } from '../data/dilemmas'
import { metaDescriptionProblem } from './persianStyle/meta'
import { dilemmaDescription } from './dilemma'

test('every dilemma has a meta description that fits a search result whole', () => {
  for (const d of DILEMMAS) assert.equal(metaDescriptionProblem(dilemmaDescription(d.setting[0])), null, d.slug)
})
