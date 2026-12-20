import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  DASTGAHS,
  FIVE_AVAZES,
  INSTRUMENTS,
  MUSIC_TIMELINE,
  centsToHz,
} from './music'
import {
  CALLIGRAPHY_SCRIPTS,
  CARPET_MOTIFS,
  CARPET_SCHOOLS,
  MINIATURE_SCHOOLS,
} from './arts'
import { ENGINEERING_SYSTEMS } from './engineering'
import {
  ASTROLABE_CITIES,
  ASTROLABE_PARTS,
  ASTROLABE_SEASONS,
  ASTRONOMY_SCHOLARS,
  BIRUNI_NANDANA_PRESET,
  MODERN_EARTH_RADIUS_KM,
  calculateBiruniEarthRadius,
  compareCalendarDrift,
  computeSolarAltitude,
} from './astronomy'
import { WHATS_NEW_ENTRIES, findWhatsNewBySlug } from './whatsNew'

test('whatsNew: all 4 Phase 2 entries are prepended with spotlight=true and unique slugs', () => {
  const slugs = new Set(WHATS_NEW_ENTRIES.map((e) => e.slug))
  assert.equal(slugs.size, WHATS_NEW_ENTRIES.length, 'unique slugs')

  const phase2 = ['music', 'arts', 'engineering', 'astronomy']
  for (const s of phase2) {
    const entry = findWhatsNewBySlug(s)
    assert.ok(entry, `missing whatsNew entry ${s}`)
    assert.equal(entry.spotlight, true)
    assert.equal(entry.jalaliDate, '۲۹ آذر ۱۴۰۵')
    assert.equal(entry.isoDate, '2026-12-20')
    assert.ok(entry.path === `/${s}`)
  }
})

test('music: 7 Dastgahs with microtonal scales, 5 Avazes, 9 instruments, and sourced timeline', () => {
  assert.equal(DASTGAHS.length, 7)
  assert.equal(FIVE_AVAZES.length, 5)
  assert.equal(INSTRUMENTS.length, 9)
  assert.ok(MUSIC_TIMELINE.length >= 5)

  const dIds = new Set<string>()
  for (const d of DASTGAHS) {
    assert.ok(!dIds.has(d.id), `duplicate dastgah id ${d.id}`)
    dIds.add(d.id)
    assert.ok(d.notes.length >= 8)
    assert.ok(d.keyGushes.length >= 4)
    assert.ok(d.melodyIndices.length >= 8)
    assert.ok(d.source.length > 5)
    for (const idx of d.melodyIndices) {
      assert.ok(idx >= 0 && idx < d.notes.length, `melody index out of range in ${d.id}`)
    }
  }

  // Shur must include a microtonal koron degree (~135 cents)
  const shur = DASTGAHS.find((d) => d.id === 'shur')!
  assert.ok(shur.notes.some((n) => n.accidental === 'koron' && n.centsFromRoot > 100 && n.centsFromRoot < 170))
  assert.equal(centsToHz(1200, 293.66), 587.32)

  const iIds = new Set<string>()
  for (const inst of INSTRUMENTS) {
    assert.ok(!iIds.has(inst.id), `duplicate instrument id ${inst.id}`)
    iIds.add(inst.id)
    assert.ok(inst.source.length > 5)
  }
})

test('arts: 7 carpet motifs, 8 carpet schools, 5 miniature schools, and 7 calligraphy stages', () => {
  assert.equal(CARPET_MOTIFS.length, 7)
  assert.equal(CARPET_SCHOOLS.length, 8)
  assert.equal(MINIATURE_SCHOOLS.length, 5)
  assert.equal(CALLIGRAPHY_SCRIPTS.length, 7)

  for (const m of CARPET_MOTIFS) {
    assert.ok(m.source.length > 5)
    assert.ok(m.cx > 0 && m.cy > 0)
  }
  for (const s of CARPET_SCHOOLS) {
    assert.ok(s.palette.length >= 4)
    assert.ok(s.source.length > 5)
  }
  for (const m of MINIATURE_SCHOOLS) {
    assert.ok(m.palette.length >= 4)
    assert.ok(m.source.length > 5)
  }
  for (const c of CALLIGRAPHY_SCRIPTS) {
    assert.ok(c.source.length > 5)
  }
})

test('engineering: 5 Iranian engineering systems with hotspots, evidence, modern reading, and sources', () => {
  assert.equal(ENGINEERING_SYSTEMS.length, 5)
  const ids = new Set<string>()
  for (const sys of ENGINEERING_SYSTEMS) {
    assert.ok(!ids.has(sys.id), `duplicate system id ${sys.id}`)
    ids.add(sys.id)
    assert.ok(sys.hotspots.length >= 4, sys.id)
    assert.ok(sys.historicalEvidence.length >= 2, sys.id)
    assert.ok(sys.modernReading.length >= 1, sys.id)
    assert.ok(sys.sources.length >= 3, sys.id)
  }
})

test('astronomy: Biruni formula matches Nandana ~99.5% accuracy, Astrolabe & Jalali calendar math hold', () => {
  const res = calculateBiruniEarthRadius(
    BIRUNI_NANDANA_PRESET.heightMeters,
    BIRUNI_NANDANA_PRESET.dipAngleDeg,
  )
  assert.ok(
    Math.abs(res.radiusKm - MODERN_EARTH_RADIUS_KM) < 80,
    `expected Biruni preset close to 6371 km, got ${res.radiusKm}`,
  )
  assert.ok(res.accuracyPercent >= 99, `expected >= 99% accuracy, got ${res.accuracyPercent}`)

  // Astrolabe: summer noon in Isfahan (32.65N, dec +23.44) -> altitude ~ 80.8°
  const summerNoon = computeSolarAltitude(32.65, 23.44, 12)
  assert.equal(summerNoon.isDaytime, true)
  assert.ok(summerNoon.altitudeDeg > 78 && summerNoon.altitudeDeg < 83, `got ${summerNoon.altitudeDeg}`)

  // Winter noon in Isfahan (32.65N, dec -23.44) -> altitude ~ 33.9°
  const winterNoon = computeSolarAltitude(32.65, -23.44, 12)
  assert.ok(winterNoon.altitudeDeg > 32 && winterNoon.altitudeDeg < 36, `got ${winterNoon.altitudeDeg}`)

  // Jalali calendar drifts less than Gregorian over 3300 years
  const drift = compareCalendarDrift(3300)
  assert.ok(drift.jalali33DriftDays < drift.gregorianDriftDays)
  assert.ok(drift.jalaliAstroDriftDays < drift.gregorianDriftDays)

  assert.equal(ASTROLABE_CITIES.length, 4)
  assert.equal(ASTROLABE_SEASONS.length, 4)
  assert.equal(ASTROLABE_PARTS.length, 4)
  assert.ok(ASTRONOMY_SCHOLARS.length >= 5)
  for (const s of ASTRONOMY_SCHOLARS) {
    assert.ok(s.source.length > 5)
  }
})
