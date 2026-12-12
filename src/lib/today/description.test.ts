import assert from 'node:assert/strict'
import { test } from 'node:test'
import { metaDescriptionProblem } from '../persianStyle/meta'
import { leafDescription } from './description'

const cases: [string, string, string, string | null][] = [
  ['۱ فروردین', 'ولیعهد در تهران', '۲۱ مارس ۱۷۸۶ م', 'آقامحمدخان در پایتخت تازه‌اش، تهران، به قدرت می‌رسد. او شهر را مرکز حکومت کرد و دربار را به آنجا برد. کار او دنباله‌دار بود.'],
  ['۴ فروردین', 'استالین فرمان بیرون رفتن ارتش سرخ را می‌دهد', '۴ فروردین ۱۳۲۵', null],
  ['۲ فروردین', 'زادروز محمود بیاتی', '۲ فروردین ۱۳۰۷', 'بازیکن فوتبال ایرانی با باشگاه‌های بسیاری بازی کرد و سال‌ها در تیم ملی ماند و پس از آن مربی شد…'],
  ['۱۹ فروردین', 'زادهٔ ' + 'کش '.repeat(40), '۸ آوریل', 'متن.'],
]

test('every leaf description is a finished sentence that fits a search result', () => {
  for (const [d, t, date, text] of cases) assert.equal(metaDescriptionProblem(leafDescription(d, t, date, text)), null, `${d}: ${leafDescription(d, t, date, text)}`)
})
