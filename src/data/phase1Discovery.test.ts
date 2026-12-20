import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  WHATS_NEW_ENTRIES,
  findWhatsNewBySlug,
  getSpotlightEntries,
  groupWhatsNewByDate,
} from './whatsNew'
import { LOANWORDS, LOANWORD_ROUTES } from './loanwords'
import { ERA_ECONOMIES, calculateBasket } from './purchasingPower'
import { TRADE_ROUTES, calculateJourney } from './tradeRoutes'
import { loadFeatureSpotlightPick } from '../server/campaigns/content'
import { renderCampaignEmail } from '../server/campaigns/render'
import type { EmailCampaign } from '../lib/campaigns'

test('whatsNew: entries are sorted newest-first, grouped cleanly, and include all 3 Phase 1 pages', () => {
  assert.ok(WHATS_NEW_ENTRIES.length >= 10)
  const slugs = new Set(WHATS_NEW_ENTRIES.map((e) => e.slug))
  assert.equal(slugs.size, WHATS_NEW_ENTRIES.length, 'unique slugs')
  for (const s of ['loanwords', 'purchasing-power', 'trade-routes']) {
    const entry = findWhatsNewBySlug(s)
    assert.ok(entry, `missing ${s}`)
    assert.equal(entry.jalaliDate, '۲۹ آذر ۱۴۰۵')
    assert.equal(entry.spotlight, true)
  }
  const groups = groupWhatsNewByDate()
  assert.ok(groups.length >= 5)
  assert.equal(groups[0].isoDate, '2026-12-20')
  assert.equal(groups[0].entries.length, 3)
  for (let i = 1; i < groups.length; i++) {
    assert.ok(groups[i - 1].isoDate >= groups[i].isoDate, 'descending isoDate')
  }
  assert.ok(getSpotlightEntries().length >= 8)
})

test('loanwords: 40+ authentic entries with roots, targets, valid routes, and sources', () => {
  assert.ok(LOANWORDS.length >= 40, `expected 40+ loanwords, got ${LOANWORDS.length}`)
  const routeIds = new Set(LOANWORD_ROUTES.map((r) => r.id))
  const ids = new Set<string>()
  for (const w of LOANWORDS) {
    assert.ok(!ids.has(w.id), `duplicate id ${w.id}`)
    ids.add(w.id)
    assert.ok(routeIds.has(w.route), `invalid route ${w.route}`)
    assert.ok(w.persian.length > 0 && w.ancientRoot.length > 0)
    assert.ok(w.targets.length >= 1)
    assert.ok(w.source.length > 3)
  }
})

test('purchasingPower: 5 eras with sourced basket items, wages, and separated evidence vs modern reading', () => {
  assert.equal(ERA_ECONOMIES.length, 5)
  for (const era of ERA_ECONOMIES) {
    assert.ok(era.basketItems.length >= 4, era.id)
    assert.ok(era.wages.length >= 3, era.id)
    assert.ok(era.historicalEvidence.length >= 2, era.id)
    assert.ok(era.modernReading.length >= 2, era.id)
    assert.ok(era.sources.length >= 3, era.id)
    const calc = calculateBasket(era, era.defaultAmount)
    assert.equal(calc.length, era.basketItems.length)
    for (const row of calc) {
      assert.ok(row.quantity > 0)
      assert.ok(row.formattedQty.length > 0)
    }
  }
})

test('tradeRoutes: 3 routes with stops, quotes, and working journey calculator', () => {
  assert.equal(TRADE_ROUTES.length, 3)
  for (const r of TRADE_ROUTES) {
    assert.ok(r.stops.length >= 6, r.id)
    assert.ok(r.quote.text.length > 10)
    const first = r.stops[0]
    const last = r.stops[r.stops.length - 1]
    const chapar = calculateJourney(r, first.id, last.id, 'chapar')
    const caravan = calculateJourney(r, first.id, last.id, 'caravan')
    assert.equal(chapar.distanceKm, r.totalKm)
    assert.equal(caravan.distanceKm, r.totalKm)
    assert.ok(chapar.estimatedDays < caravan.estimatedDays, 'chapar faster than caravan')
    assert.equal(chapar.stopsPassed.length, r.stops.length)
    assert.ok(chapar.goodsEncountered.length >= 5)

    // Reverse trip works too
    const rev = calculateJourney(r, last.id, first.id, 'caravan')
    assert.equal(rev.reversed, true)
    assert.equal(rev.distanceKm, r.totalKm)
    assert.equal(rev.stopsPassed[0].id, last.id)
  }
})

test('feature-spotlight campaign template: supports weekly rotation and explicit featureSlug pinning', () => {
  const pinned = loadFeatureSpotlightPick({ featureSlug: 'loanwords' }, new Date('2026-12-20T12:00:00Z'))
  assert.equal(pinned.slug, 'loanwords')
  assert.equal(pinned.path, '/loanwords')

  const auto = loadFeatureSpotlightPick({}, new Date('2026-12-20T12:00:00Z'))
  assert.ok(auto.slug.length > 0 && auto.path.startsWith('/'))

  const fakeCampaign: EmailCampaign = {
    id: 6,
    slug: 'feature-spotlight',
    title: 'این بخش سایت را دیدی؟',
    templateId: 'feature-spotlight',
    format: 'classic-gold',
    enabled: false,
    subject: 'این بخش تاریخ ایران را دیدی؟',
    intro: 'معرفی کوتاه این هفته.',
    footerNote: 'همهٔ تازه‌ها در سایت.',
    ctaLabel: '',
    ctaUrl: '',
    segment: 'all_verified',
    scheduleKind: 'weekly',
    scheduleWeekday: 3,
    scheduleHour: 18,
    scheduleTimezone: 'Asia/Tehran',
    minDaysBetweenSends: 7,
    options: { featureSlug: 'trade-routes' },
    lastRunAt: null,
    createdAt: 0,
    updatedAt: 0,
  }
  const rendered = renderCampaignEmail(fakeCampaign, {
    siteUrl: 'https://iiraan.com',
    recipientName: 'علی',
    stampCount: 5,
    unsubscribeUrl: 'https://iiraan.com/unsubscribe/campaign?token=test',
    now: new Date('2026-12-20T12:00:00Z'),
  })
  assert.ok(rendered.html.includes('dir="rtl"'))
  assert.ok(rendered.html.includes('https://iiraan.com/trade-routes'))
  assert.ok(rendered.html.includes('https://iiraan.com/whats-new'))
  assert.ok(rendered.text.includes('https://iiraan.com/trade-routes'))
})
