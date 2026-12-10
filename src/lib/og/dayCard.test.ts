import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY_CARD_SIZES, dayCardSvg, isDayCardSize, type DayCardText } from './dayCard'
import type { Measure } from './card'

// a stand-in for resvg: every character is half the font size wide
const measure: Measure = (s, _face, size) => Array.from(s).length * size * 0.5
const card: DayCardText = { kicker: 'شناسنامهٔ تاریخی روز', name: 'سارا & <b>', big: 'من آبان‌روزم', lines: ['زادهٔ جشن آبانگان', '۱۰ آبان، ۱ نوامبر'], site: 'iiraan.com/birthday' }

test('three sizes, each drawn at its own pixel size', () => {
  for (const [size, { w, h }] of Object.entries(DAY_CARD_SIZES)) {
    assert.ok(isDayCardSize(size))
    const svg = dayCardSvg(card, size as keyof typeof DAY_CARD_SIZES, measure)
    assert.match(svg, new RegExp(`^<svg [^>]*width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"`))
    assert.match(svg, /<pattern id="g"/, 'the girih lattice')
    assert.match(svg, /iiraan\.com\/birthday/)
    assert.match(svg, /من آبان‌روزم/)
  }
  assert.ok(!isDayCardSize('toString') && !isDayCardSize('huge') && !isDayCardSize(undefined))
})

test('text is escaped, so a name cannot add markup', () => {
  const svg = dayCardSvg(card, 'post', measure)
  assert.match(svg, /سارا &amp; &lt;b&gt;/)
  assert.doesNotMatch(svg, /<b>/)
})

test('a long big line shrinks to fit two lines inside the margins', () => {
  const long = { ...card, big: 'من زادهٔ روزی بسیار بسیار بلند در گاه‌شمار ایران باستانم که نامش در هیچ کارتی جا نمی‌شود' }
  for (const size of Object.keys(DAY_CARD_SIZES) as (keyof typeof DAY_CARD_SIZES)[]) {
    const svg = dayCardSvg(long, size, measure)
    const w = DAY_CARD_SIZES[size].w
    for (const m of svg.matchAll(/<text [^>]*font-weight="900" font-size="([\d.]+)"[^>]*>([^<]*)<\/text>/g)) {
      assert.ok(measure(m[2].replace(/\u200F/g, ''), 'black', Number(m[1])) <= w, `${size}: ${m[2]}`)
    }
  }
})
