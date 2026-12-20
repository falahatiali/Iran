import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { dynasties } from './dynasties'
import {
  LUMINARIES,
  LUMINARY_CATEGORIES,
  getBirthCitiesWithCounts,
  getContemporaries,
  getLuminaryBySlug,
  getLuminaryNeighbors,
  luminaryMetaDescription,
} from './luminaries'
import { metaDescriptionProblem } from '../lib/persianStyle/meta'

const REPO_ROOT = path.resolve(import.meta.dirname, '../..')

test('luminaries dataset has at least 36 unique, chronologically sorted figures across all 6 categories', () => {
  assert.ok(LUMINARIES.length >= 36, `Expected >= 36 luminaries, got ${LUMINARIES.length}`)

  const slugs = new Set<string>()
  const categoriesSeen = new Set<string>()
  for (let i = 0; i < LUMINARIES.length; i++) {
    const l = LUMINARIES[i]
    assert.ok(!slugs.has(l.slug), `Duplicate slug: ${l.slug}`)
    slugs.add(l.slug)
    categoriesSeen.add(l.category)

    assert.ok(l.birthYear < l.deathYear, `Invalid lifespan for ${l.slug}: ${l.birthYear}..${l.deathYear}`)
    assert.ok(l.deathYear - l.birthYear >= 20 && l.deathYear - l.birthYear <= 115, `Implausible age for ${l.slug}`)
    if (i > 0) {
      assert.ok(LUMINARIES[i - 1].birthYear <= l.birthYear, `Not sorted chronologically at ${l.slug}`)
    }
  }

  for (const cat of LUMINARY_CATEGORIES) {
    assert.ok(categoriesSeen.has(cat.id), `Category ${cat.id} has no luminaries`)
  }
})

test('every luminary has complete biography, achievements, works, framing, sources, valid dynastySlug, and valid local image', () => {
  const validDynastySlugs = new Set(dynasties.map((d) => d.slug))

  for (const l of LUMINARIES) {
    assert.ok(l.biography.earlyLife.length > 50, `Short earlyLife for ${l.slug}`)
    assert.ok(l.biography.careerAndJourneys.length > 50, `Short careerAndJourneys for ${l.slug}`)
    assert.ok(l.biography.turningPoints.length > 50, `Short turningPoints for ${l.slug}`)
    assert.ok(l.biography.globalLegacy.length > 50, `Short globalLegacy for ${l.slug}`)

    assert.ok(l.achievements.length >= 3, `Need >= 3 achievements for ${l.slug}`)
    assert.ok(l.famousWorks.length >= 1, `Need >= 1 famousWork for ${l.slug}`)
    assert.ok(l.sources.length >= 2, `Need >= 2 sources for ${l.slug}`)
    assert.ok(l.framing.historicalEvidence.length > 30, `Short historicalEvidence for ${l.slug}`)
    assert.ok(l.framing.philosophicalReading.length > 30, `Short philosophicalReading for ${l.slug}`)
    assert.ok(l.framing.todayMeaning.length > 30, `Short todayMeaning for ${l.slug}`)

    if (l.dynastySlug) {
      assert.ok(validDynastySlugs.has(l.dynastySlug), `Invalid dynastySlug "${l.dynastySlug}" on ${l.slug}`)
    }

    if (l.image) {
      const filePath = path.join(REPO_ROOT, 'public', l.image.replace(/^\//, ''))
      assert.ok(fs.existsSync(filePath), `Missing image file for ${l.slug}: ${filePath}`)
      const size = fs.statSync(filePath).size
      assert.ok(size > 500, `Image file too small for ${l.slug}: ${size} bytes`)
    }
  }
})

test('every luminary meta description passes Persian SEO length and completeness rules', () => {
  for (const l of LUMINARIES) {
    const desc = luminaryMetaDescription(l)
    const problem = metaDescriptionProblem(desc)
    assert.equal(problem, null, `Meta description problem for ${l.slug}: ${problem} — "${desc}"`)
  }
})

test('contemporary overlap logic accurately matches historical contemporaries', () => {
  const ibnSina = getLuminaryBySlug('ibn-sina')
  assert.ok(ibnSina)
  const contemporaries = getContemporaries(ibnSina)
  const slugs = new Set(contemporaries.map((c) => c.luminary.slug))

  // Ibn Sina (980-1037) overlapped with Biruni (973-1048), Ferdowsi (940-1020), Beyhaqi (995-1077), Naser Khosrow (1004-1088)
  assert.ok(slugs.has('al-biruni'), 'Biruni must be a contemporary of Ibn Sina')
  assert.ok(slugs.has('ferdowsi'), 'Ferdowsi must be a contemporary of Ibn Sina')
  assert.ok(slugs.has('beyhaqi'), 'Beyhaqi must be a contemporary of Ibn Sina')
  assert.ok(!slugs.has('hafez'), 'Hafez must not be a contemporary of Ibn Sina')
  assert.ok(!slugs.has('ibn-sina'), 'Ibn Sina must not be listed as his own contemporary')

  const biruniMatch = contemporaries.find((c) => c.luminary.slug === 'al-biruni')
  assert.equal(biruniMatch?.overlapYears, 57)

  const neighbors = getLuminaryNeighbors('ibn-sina')
  assert.ok(neighbors.prev && neighbors.next)
  assert.ok(getBirthCitiesWithCounts().length >= 10)
})
