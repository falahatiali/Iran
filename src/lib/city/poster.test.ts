import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getCity } from '../../data/cities'
import { posterModel, cityPosterJobs } from '../../server/cities/poster'
import { isPosterSize, nameSlot, posterFooter, NAME_MAX, POSTER_SIZES, posterImage, posterPath, posterSvg, sanitizeName } from './poster'

const measure = (s: string, _f: unknown, size: number) => s.length * size * 0.5

test('a reader name is cleaned: no markup, no bidi overrides, at most NAME_MAX characters', () => {
  assert.equal(sanitizeName('  مریم   رضایی '), 'مریم رضایی')
  assert.equal(sanitizeName('<script>alert(1)</script>'), 'scriptalert1script')
  assert.equal(sanitizeName('علی\u202Eمحمد'), 'علیمحمد')
  assert.equal(sanitizeName('نیم‌فاصله'), 'نیم‌فاصله')
  assert.equal([...sanitizeName('ب'.repeat(80))].length, NAME_MAX)
  assert.equal(sanitizeName(undefined), '')
})

test('poster sizes, paths and the name slot stay inside each canvas', () => {
  assert.deepEqual([POSTER_SIZES.story.w, POSTER_SIZES.story.h, POSTER_SIZES.post.h, POSTER_SIZES.x.w, POSTER_SIZES.x.h], [1080, 1920, 1350, 1200, 675])
  assert.ok(isPosterSize('story') && !isPosterSize('toString') && !isPosterSize('big'))
  assert.equal(posterImage('borazjan', 'post'), '/og/city/borazjan-post.jpg')
  assert.equal(posterPath('borazjan', 'x'), '/city/borazjan/poster/x')
  for (const s of ['story', 'post', 'x'] as const) {
    const slot = nameSlot(s)
    assert.ok(slot.y > 0 && slot.y < POSTER_SIZES[s].h && slot.x > 0 && slot.x <= POSTER_SIZES[s].w && slot.maxW < POSTER_SIZES[s].w)
  }
})

test('the Borazjan poster is drawn at each size from the data, with the city name and the site', () => {
  const model = posterModel(getCity('borazjan')!, 2026)
  assert.equal(model.headline, 'بیش از ۲۳۰۰ سال تاریخ زیر پای من')
  assert.ok(model.layers.length >= 4 && model.layers[0].name === 'امروز')
  for (const c of ['story', 'post', 'x', 'og'] as const) {
    const svg = posterSvg(model, c, measure)
    const [w, h] = c === 'og' ? [1200, 630] : [POSTER_SIZES[c].w, POSTER_SIZES[c].h]
    assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"`), c)
    assert.ok(svg.includes('برازجان') && svg.includes('iiraan.com/city/borazjan'), c)
  }
  assert.deepEqual(cityPosterJobs(2026).map((j) => j.rel), ['city/borazjan.jpg', 'city/borazjan-story.jpg', 'city/borazjan-post.jpg', 'city/borazjan-x.jpg'])
})

test('poster text is escaped', () => {
  const svg = posterSvg({ city: 'a<b', province: 'p&q', headline: '"h"', layers: [], url: 'u' }, 'story', measure)
  assert.ok(svg.includes('a&lt;b') && svg.includes('p&amp;q') && !svg.includes('a<b'))
})

test('on vertical posters the name sits between «زادگاه من» and the site address without touching either', () => {
  for (const s of ['story', 'post'] as const) {
    const f = posterFooter(s)
    assert.ok(f.nameY - 0.8 * f.namePx >= f.titleY + 0.35 * f.titlePx, `${s}: name hits the title`)
    assert.ok(f.urlY - 0.8 * f.urlPx >= f.nameY + 0.35 * f.namePx, `${s}: name hits the address`)
    assert.equal(nameSlot(s).y, f.nameY)
  }
})
