import assert from 'node:assert/strict'
import test from 'node:test'
import { isSingleDay } from './parseDate'

test('a span, an Old/New Style pair or a second calendar is not a single day', () => {
  for (const t of ['۱۲ تا ۲۹ اکتبر ۵۳۹ پ.م.', '۵–۶ ژانویهٔ ۱۴۷۸ م', '۱۰/۲۲ فوریهٔ ۱۸۲۸ م', '۶ مه ۵۳ پ.م. (به تقویم رومی ۹ ژوئن)', '۱۴–۲۳ دسامبر ۱۹۰۷']) assert.equal(isSingleDay(t), false, t)
  for (const t of ['۸ ژانویهٔ ۱۹۳۶ م (۱۷ دی ۱۳۱۴)', '۱۰ ژانویهٔ ۱۹۰۶ / ۲۰ دی ۱۲۸۴', '۲۹ سپتامبر ۵۲۲ پ.م. (۱۰ باگیادی)', '29 September 522 BCE']) assert.equal(isSingleDay(t), true, t)
})
