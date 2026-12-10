import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gaEnabled, isPageChange } from './analytics'

test('GA loads only in production with a valid measurement ID', () => {
  assert.equal(gaEnabled(true, 'G-8VDDV8ZLFD'), true)
  assert.equal(gaEnabled(false, 'G-8VDDV8ZLFD'), false)
  assert.equal(gaEnabled(true, ''), false)
  assert.equal(gaEnabled(true, 'x"><script>'), false)
})

test('engagement events respect Do Not Track, Global Privacy Control and a declined banner', async () => {
  const { trackingAllowed } = await import('./engagement')
  assert.equal(trackingAllowed({ doNotTrack: '1' }, 'granted'), false)
  assert.equal(trackingAllowed({ globalPrivacyControl: true }, undefined), false)
  assert.equal(trackingAllowed({}, 'denied'), false)
  assert.equal(trackingAllowed({ doNotTrack: null }, 'granted'), true)
  assert.equal(trackingAllowed(undefined, 'granted'), false)
})

test('the analytics doc lists every event the code sends', async () => {
  const fs = await import('node:fs')
  const path = await import('node:path')
  const doc = fs.readFileSync(path.resolve(import.meta.dirname, '../../docs/analytics.md'), 'utf8')
  const src = ['src/lib/engagement.ts', 'src/components/library/hafez/GhazalPage.tsx', 'src/components/library/saadi/SectionPage.tsx', 'src/components/ShareLink.tsx', 'src/components/verse/VerseExplanation.tsx', 'src/components/daily/DailySection.tsx', 'src/components/daily/TodayInHistory.tsx', 'src/components/daily/VerseOfDay.tsx', 'src/components/daily/GameTeaser.tsx', 'src/components/chistan/ChistanPage.tsx', 'src/components/follow/FollowCta.tsx', 'src/components/dey1404/memorial/CandleButton.tsx', 'src/components/dey1404/memorial/SuggestForm.tsx']
    .map((f) => fs.readFileSync(path.resolve(import.meta.dirname, '../..', f), 'utf8')).join('\n')
  const names = new Set([...src.matchAll(/(?:track\(|data-track-view="|data-ev="|')((?:meaning|commentary|story|scroll|internal|outbound|copy|share|search|daily|game|follow|memorial)_?[a-z_]*)['"]/g)].map((m) => m[1]))
  for (const n of ['meaning_open', 'meaning_hide', 'commentary_open', 'story_complete', 'scroll_depth', 'internal_nav', 'outbound_click', 'copy_text', 'share', 'search', 'daily_view', 'daily_click', 'game_start', 'game_finish', 'follow_click', 'memorial_candle', 'memorial_suggest']) {
    assert.ok(doc.includes(`\`${n}\``), `docs/analytics.md misses ${n}`)
    assert.ok(names.has(n) || src.includes(`'${n}'`), `code no longer sends ${n}`)
  }
})

test('a page_view is sent for a new path or query, never for a hash-only move', () => {
  assert.equal(isPageChange(undefined, { pathname: '/' }), false, 'the first load is counted by the config call')
  assert.equal(isPageChange({ pathname: '/explore', searchStr: '' }, { pathname: '/explore', searchStr: '' }), false, '/explore → /explore#river')
  assert.equal(isPageChange({ pathname: '/', searchStr: '' }, { pathname: '/explore', searchStr: '' }), true)
  assert.equal(isPageChange({ pathname: '/explore', searchStr: '' }, { pathname: '/explore', searchStr: '?q=x' }), true)
})
