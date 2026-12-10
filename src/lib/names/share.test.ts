import assert from 'node:assert/strict'
import test from 'node:test'
import { cardFile, cardUrl, sharedLink, sizeById } from './share'
import { SITE_URL } from '../seo'
import { SHARE_SIZES, nameShareSvg, type NameCard } from '../og/nameCard'

const measure = (s: string, _face: string, size: number) => s.length * size * 0.5
const card: NameCard = { slug: 'siyavash', name: 'سیاوش', latin: 'Siyavash', meaning: 'دارندهٔ اسبان سیاه', couplets: 441, verse: ['سیاووش زو خواست کاید پدید', 'ببایست لختی چمید و چرید'], story: 'داستان رزم کاووس' }

test('the three sizes, each with its own folder, address and file name', () => {
  assert.deepEqual(SHARE_SIZES.map((s) => [s.id, s.w, s.h]), [['story', 1080, 1920], ['post', 1080, 1350], ['wide', 1200, 675]])
  assert.equal(new Set(SHARE_SIZES.map((s) => s.kind)).size, 3)
  assert.equal(cardUrl('siyavash', sizeById('post')), '/og/name-post/siyavash.jpg')
  assert.equal(cardFile('siyavash', sizeById('wide')), 'iiraan-name-siyavash-1200x675.jpg')
})

test('a shared link is the name\'s own page, tagged by how it was shared', () => {
  assert.equal(sharedLink('siyavash', 'telegram'), `${SITE_URL}/name/siyavash?utm_source=name_share&utm_medium=telegram`)
})

test('every size is drawn at its own dimensions, with the name on it', () => {
  for (const size of SHARE_SIZES) {
    const svg = nameShareSvg(card, measure, size)
    assert.match(svg, new RegExp(`^<svg [^>]*width="${size.w}" height="${size.h}" viewBox="0 0 ${size.w} ${size.h}"`))
    assert.ok(svg.includes('سیاوش'))
  }
})

test('only what the page sources reaches a card: no ancient form without one, no verse without a couplet', () => {
  const plain = nameShareSvg({ ...card, verse: undefined, story: undefined }, measure, sizeById('story'))
  assert.ok(!plain.includes('Noto Sans Old Persian') && !plain.includes('Inscriptional Pahlavi'))
  assert.ok(!plain.includes('سیاووش'))
  assert.ok(plain.includes('بیت شاهنامه'))
  const old = nameShareSvg({ ...card, script: { kind: 'cuneiform', text: '𐎤𐎢𐎽𐎢𐏁', tr: 'Kuruš' } }, measure, sizeById('post'))
  assert.ok(old.includes('Noto Sans Old Persian') && old.includes('𐎤𐎢𐎽𐎢𐏁'))
})
