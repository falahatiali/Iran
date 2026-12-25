/* «مخاطبان»: the facts of a visit (address, place, machine, the VPN guess) and the steps inside a feature. */
import assert from 'node:assert/strict'
import { test as plain } from 'node:test'
import { eachDriver, registered, rejects, setup, type T } from '../accounts/testkit'
import { cleanFilter, cleanIp, flatProps, placeName } from './audience'
import { guessNet, zoneOffset } from '../../lib/audience'

const AT = Date.UTC(2026, 11, 17, 12)
const V1 = 'aaaaaaaaaaaaaaaaaaaaaaaa', V2 = 'bbbbbbbbbbbbbbbbbbbbbbbb', V3 = 'cccccccccccccccccccccccc', V4 = 'dddddddddddddddddddddddd'
const PIXEL = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15'
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0'

type Who = Parameters<T['s']['logView']>[0]
const open = (t: T, who: Who, v: string, o: { ip: string; ua: string; country?: string; city?: string; ipZone?: string; zone?: string; d?: string; u?: object; h?: string }, pages = ['/']) =>
  pages.reduce(async (p, path, n) => {
    await p
    await t.s.logView(who, { v, n, p: path, r: n ? pages[n - 1] : undefined, d: o.d ?? 'mobile', z: o.zone, l: 'fa-IR', s: '390x844', u: n ? undefined : o.u, h: n ? undefined : o.h },
      { ...t.req, ip: o.ip, userAgent: o.ua, geo: { country: o.country, city: o.city, zone: o.ipZone } })
    t.tick(5000)
  }, Promise.resolve())

plain('the VPN guess: the address against the clock', () => {
  assert.equal(zoneOffset('Asia/Tehran', AT), 210)
  assert.equal(zoneOffset('Not/AZone', AT), null)
  assert.equal(guessNet({ country: 'IR', ipZone: 'Asia/Tehran', zone: 'Asia/Tehran' }, AT), 'iran')
  assert.equal(guessNet({ country: 'DE', ipZone: 'Europe/Berlin', zone: 'Asia/Tehran' }, AT), 'iran_vpn', 'an address abroad, a clock on Tehran time')
  assert.equal(guessNet({ country: 'NL', zone: 'Asia/Tehran' }, AT), 'iran_vpn', 'the country alone is enough')
  assert.equal(guessNet({ country: 'NL', ipZone: 'Europe/Amsterdam', zone: 'America/Toronto' }, AT), 'vpn', 'the clock is somewhere else again')
  assert.equal(guessNet({ country: 'DE', ipZone: 'Europe/Berlin', zone: 'Europe/Amsterdam' }, AT), 'abroad', 'two names for the same clock agree')
  assert.equal(guessNet({ country: 'DE', zone: 'Europe/Berlin' }, AT), 'abroad')
  assert.equal(guessNet({ country: 'T1', zone: 'Asia/Tehran' }, AT), 'vpn', 'Tor')
  assert.equal(guessNet({ zone: 'Asia/Tehran' }, AT), 'unknown', 'no country, no guess')
  assert.equal(guessNet({ country: 'XX' }, AT), 'unknown')
})

plain('addresses, place names, filters and props are cleaned', () => {
  assert.equal(cleanIp(' 5.160.1.9 '), '5.160.1.9')
  assert.equal(cleanIp('::ffff:5.160.1.9'), '5.160.1.9')
  assert.equal(cleanIp('2A01:4F8::1'), '2a01:4f8::1')
  for (const bad of ['999.1.1.1', 'unknown', '1.2.3', '<b>', 7, null]) assert.equal(cleanIp(bad), null, String(bad))
  assert.equal(placeName('Tehran'), 'Tehran')
  assert.equal(placeName(Buffer.from('Tehrān', 'utf8').toString('latin1')), 'Tehrān', 'UTF-8 that arrived as Latin-1')
  assert.equal(placeName('  '), null)
  assert.deepEqual(cleanFilter({ city: ' Shiraz ', evil: 'x', ip: 'nope', who: 'guests', os: 5 }), { wire: { city: 'Shiraz', who: 'guests' }, repo: { city: 'Shiraz', signedIn: false } })
  assert.equal(flatProps({ design: 3, ok: true, score: 12.345, 'bad key': 1, name: 'two words' }), 'design=3 ok=1 score=12.35 name=two_words')
  assert.equal(flatProps({}), null)
})

eachDriver((test, driver) => {
test('each visit keeps where it came from and on what machine; the admin narrows by any of it', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  const mina = (await registered(t, 'mina@example.com', 'reader-long-pass')).me
  await open(t, mina, V1, { ip: '5.160.1.9', ua: PIXEL, country: 'IR', city: 'Shiraz', ipZone: 'Asia/Tehran', zone: 'Asia/Tehran', u: { s: 'Instagram', m: 'story', c: 'yalda' } }, ['/', '/king/cyrus-ii'])
  await open(t, null, V2, { ip: '185.1.2.3', ua: WIN, country: 'DE', city: 'Frankfurt am Main', ipZone: 'Europe/Berlin', zone: 'Asia/Tehran', d: 'desktop', h: 'www.google.com' })
  await open(t, null, V3, { ip: '185.1.2.3', ua: MAC, country: 'DE', city: 'Berlin', ipZone: 'Europe/Berlin', zone: 'Europe/Berlin', d: 'desktop' })
  await open(t, null, V4, { ip: '66.249.1.1', ua: 'Mozilla/5.0 (compatible; Googlebot/2.1)', country: 'US' })

  const a = await t.s.adminAudience(admin, { days: 7 })
  assert.deepEqual(a.totals, { visits: 3, people: 1, ips: 2, cities: 3, countries: 2 }, 'the crawler left no facts')
  assert.equal(a.hasCities, true)
  assert.deepEqual(a.net.map((x) => [x.value, x.visits]).sort(), [['abroad', 1], ['iran', 1], ['iran_vpn', 1]])
  assert.deepEqual(a.countries.map((x) => [x.value, x.visits, x.share]), [['DE', 2, 67], ['IR', 1, 33]])
  assert.deepEqual(a.os.map((x) => x.value).sort(), ['Android', 'Windows', 'macOS'])
  assert.deepEqual(a.browsers.map((x) => x.value).sort(), ['Chrome', 'Firefox', 'Safari'])
  assert.deepEqual(a.sources.map((x) => [x.value, x.visits]).sort(), [['google.com', 1], ['instagram', 1]])
  assert.deepEqual(a.campaigns.map((x) => x.value), ['yalda'])
  assert.deepEqual(a.cities.find((c) => c.value === 'Shiraz'), { value: 'Shiraz', visits: 1, people: 1, share: 33 })

  const shiraz = await t.s.adminAudience(admin, { days: 7, filter: { city: 'Shiraz' } })
  assert.equal(shiraz.totals.visits, 1)
  assert.deepEqual(shiraz.os.map((x) => x.value), ['Android'], 'the machines of one city')
  assert.deepEqual(shiraz.filter, { city: 'Shiraz' })

  const vpn = await t.s.adminVisits(admin, { facts: true, days: 7, filter: { net: 'iran_vpn' } })
  assert.deepEqual(vpn.items.map((v) => v.id), [V2])
  const f = vpn.items[0].facts!
  assert.deepEqual([f.ip, f.country, f.city, f.os, f.osVersion, f.browser, f.zone, f.lang, f.screen, f.net, f.source], ['185.1.2.3', 'DE', 'Frankfurt am Main', 'Windows', '10/11', 'Firefox', 'Asia/Tehran', 'fa-ir', '390x844', 'iran_vpn', 'google.com'])
  const sameIp = await t.s.adminVisits(admin, { facts: true, filter: { ip: '185.1.2.3' } })
  assert.deepEqual(sameIp.items.map((v) => v.id).sort(), [V2, V3])
  assert.deepEqual((await t.s.adminVisits(admin, { facts: true, filter: { who: 'readers' } })).items.map((v) => v.id), [V1])

  const all = await t.s.adminVisits(admin, {})
  assert.equal(all.items.find((v) => v.id === V1)!.facts!.city, 'Shiraz', 'the plain list carries the facts too')
  assert.equal(all.items.find((v) => v.id === V4)!.facts, null)
  const one = await t.s.adminVisit(admin, { id: V1 })
  assert.equal(one.visit!.facts!.campaign, 'yalda')

  await rejects(t.s.adminAudience(mina, {}), 'forbidden')
  await rejects(t.s.adminAudience(null, {}), 'unauthorized')
})

test('a later page of the same visit does not rewrite its facts; signing in on the way gives the visit to the account', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  const mina = (await registered(t, 'mina@example.com', 'reader-long-pass')).me
  await open(t, null, V1, { ip: '5.160.1.9', ua: PIXEL, country: 'IR', city: 'Shiraz', zone: 'Asia/Tehran' })
  await t.s.logView(mina, { v: V1, n: 1, p: '/explore', r: '/', d: 'mobile', z: 'Europe/Berlin' }, { ...t.req, ip: '9.9.9.9', userAgent: WIN, geo: { country: 'DE', city: 'Berlin' } })
  const v = (await t.s.adminVisits(admin, { facts: true, filter: {} })).items[0]
  assert.deepEqual([v.facts!.ip, v.facts!.city, v.facts!.os, v.reader?.id], ['5.160.1.9', 'Shiraz', 'Android', mina.id])
  assert.equal((await t.s.adminAudience(admin, { days: 7, filter: { who: 'readers' } })).totals.visits, 1)
})

test('steps inside a feature: counted per step, shown with the visit, the reader and the place', async () => {
  const t = await setup(driver)
  const admin = (await registered(t, 'admin@example.com', 'admin-long-pass')).me
  const mina = (await registered(t, 'mina@example.com', 'reader-long-pass')).me
  await open(t, mina, V1, { ip: '5.160.1.9', ua: PIXEL, country: 'IR', city: 'Shiraz', zone: 'Asia/Tehran' })
  await open(t, null, V2, { ip: '185.1.2.3', ua: WIN, country: 'DE', zone: 'Asia/Tehran', d: 'desktop' })
  const step = async (who: Who, v: string, s: string, d?: object) => { assert.deepEqual(await t.s.logStep(who, { f: 'yalda-card', s, d, v, p: '/yalda?x=1' }, t.req), { kept: true }); t.tick(1000) }
  await step(mina, V1, 'open'); await step(null, V2, 'open'); await step(mina, V1, 'pick-verse', { verse: 12 }); await step(mina, V1, 'save-image', { design: 3 }); await step(mina, V1, 'save-image', { design: 4 })
  for (const bad of [{ f: 'Yalda', s: 'open' }, { f: 'yalda-card', s: 'has space' }, { f: 'yalda-card' }, null]) assert.deepEqual(await t.s.logStep(null, bad, t.req), { kept: false })

  const r = await t.s.adminFeatures(admin, { days: 7 })
  assert.equal(r.features.length, 1)
  const y = r.features[0]
  assert.deepEqual([y.feature, y.label, y.events, y.visits, y.people], ['yalda-card', 'کارت یلدا و نوروز', 5, 2, 1])
  assert.deepEqual(y.steps.map((s) => [s.step, s.events, s.visits, s.main, s.fromPrev, s.fromFirst]), [
    ['open', 2, 2, true, null, null], ['pick-verse', 1, 1, true, 50, 50], ['pick-design', 0, 0, true, 0, 0], ['name-set', 0, 0, true, 0, 0], ['share', 0, 0, true, 0, 0],
    ['save-image', 2, 1, false, null, null],
  ], 'the road in its fixed order, also the steps nobody reached; a side step after it')
  assert.equal(y.conversion, 0, 'nobody reached the goal')
  // a feature without a road keeps the order its steps were first seen in
  await t.s.logStep(null, { f: 'new-thing', s: 'zeta', v: V2 }, t.req); t.tick(1000)
  await t.s.logStep(null, { f: 'new-thing', s: 'alpha', v: V2 }, t.req); t.tick(1000)
  const other = (await t.s.adminFeatures(admin, { days: 7 })).features.find((f) => f.feature === 'new-thing')!
  assert.deepEqual([other.label, other.conversion, other.steps.map((s) => s.step)], ['new-thing', null, ['zeta', 'alpha']])

  const ev = await t.s.adminFeatureEvents(admin, { feature: 'yalda-card' })
  assert.equal(ev.items.length, 5)
  assert.deepEqual([ev.items[0].step, ev.items[0].detail, ev.items[0].path, ev.items[0].reader?.id, ev.items[0].facts?.city, ev.items[0].facts?.ip], ['save-image', 'design=4', '/yalda', mina.id, 'Shiraz', '5.160.1.9'])
  assert.equal(ev.items.find((e) => e.visit === V2)!.facts!.net, 'iran_vpn')
  assert.equal((await t.s.adminFeatureEvents(admin, { feature: 'duel' })).items.length, 0)

  const visit = await t.s.adminVisit(admin, { id: V1 })
  assert.deepEqual(visit.events.map((e) => e.step), ['open', 'pick-verse', 'save-image', 'save-image'], 'oldest first, beside the visit')
  assert.equal((await t.s.adminReader(admin, { id: mina.id })).events.length, 4)

  // the reader's own switches reach the steps and the facts too
  await t.s.clearMyJourney(mina)
  assert.equal((await t.s.adminReader(admin, { id: mina.id })).events.length, 0)
  assert.equal((await t.s.adminAudience(admin, { days: 7 })).totals.visits, 1, 'the cleared reader left no facts')
  assert.deepEqual(await t.s.logStep({ ...mina, journeyOff: true }, { f: 'yalda-card', s: 'open' }, t.req), { kept: false })
  await rejects(t.s.adminFeatures(mina, {}), 'forbidden')

  // old rows go with the rest of the log
  t.tick(401 * 86_400_000)
  await t.s.housekeeping()
  assert.equal((await t.s.adminFeatures(admin, { days: 365 })).features.length, 0)
  assert.equal((await t.s.adminAudience(admin, { days: 365 })).totals.visits, 0)
})
})
