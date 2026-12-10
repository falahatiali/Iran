import assert from 'node:assert/strict'
import { test } from 'node:test'
import { composeDescription, firstFitting, leadingClauses, listFitting, opening, quotedOpening, sentences, wholeOrLeading } from './metaDescription'
import { metaDescriptionProblem } from './persianStyle/meta'

const s40 = 'کوروش بزرگ بنیان‌گذار شاهنشاهی هخامنشی بود.' // 43
const long = 'این جمله‌ای بسیار بلند است که به تنهایی از سقف یک توضیح متا بیشتر می‌شود و هرگز نباید به شکل بریده در نتیجهٔ جست‌وجو دیده شود، چون خواننده را سردرگم می‌کند و معنای کامل ندارد.'

test('fixed sentences are added in order while they fit; a sentence that does not fit is skipped, never cut', () => {
  const d = composeDescription(long, s40, s40, s40, s40)
  assert.ok(!d.includes('بلند'))
  assert.equal(d, [s40, s40, s40].join(' '))
  assert.equal(metaDescriptionProblem(d), null)
})

test('a flexible part gets the room the fixed ones leave, and fillers top up to the minimum only', () => {
  const d = composeDescription((room) => quotedOpening('یکی را از ملوک مدّتِ عمر سپری شد؛ قایم‌مقامی نداشت؛ وصیّت کرد که بامدادان نخستین کسی که از در شهر اندر آید، تاج شاهی بر سر وی نهند.', room), 'آغاز حکایت ۲۸ از باب دوم گلستان سعدی.', { fill: 'متن کامل با معنی بند به بند.' })
  assert.match(d, /^«یکی را از ملوک/)
  assert.ok(d.length <= 155, String(d.length))
  assert.ok(!composeDescription(s40, s40, s40, { fill: 'پرکننده.' }).includes('پرکننده'))
})

test('a sentence without an end mark gets a full stop', () => {
  assert.equal(composeDescription('بی نقطه'), 'بی نقطه.')
})

test('sentences split at real sentence ends, not inside «پ.م.»', () => {
  assert.deepEqual(sentences('در ۵۵۹ پ.م. به تخت نشست. بابل را گشود.'), ['در ۵۵۹ پ.م. به تخت نشست.', 'بابل را گشود.'])
})

test('a quoted opening ends at a clause boundary and fits its room', () => {
  assert.equal(quotedOpening('یکی را از ملوک مدّتِ عمر سپری شد؛ قایم‌مقامی نداشت؛ وصیت کرد', 40), '«یکی را از ملوک مدّتِ عمر سپری شد»')
  assert.equal(quotedOpening('سه واژه فقط؛ و دیگر', 40, 4), '«سه واژه فقط؛ و دیگر»')
  assert.equal(quotedOpening('یک دو سه چهار پنج شش هفت', 10), null)
})

test('leading clauses keep whole «؛» clauses only', () => {
  assert.equal(leadingClauses('نخستین بند کوتاه است؛ دومین بند بسیار بلندتر از جای خالی است', 30), 'نخستین بند کوتاه است.')
})

test('firstFitting falls back to a shorter sentence when the long one has no room', () => {
  assert.equal(firstFitting('یک جملهٔ بلند که جا نمی‌شود', 'کوتاه')(10), 'کوتاه.')
  assert.equal(firstFitting('بلند بلند بلند')(5), null)
})

test('listFitting names as many items as fit, joined the Persian way', () => {
  const list = listFitting('در این روز: ', ['کوروش', 'داریوش', 'خشایارشا'])
  assert.equal(list(200), 'در این روز: کوروش، داریوش و خشایارشا.')
  assert.equal(list(27), 'در این روز: کوروش و داریوش.')
  assert.equal(list(5), null)
})

test('listFitting can join with its own separator and close with a tail', () => {
  assert.equal(listFitting('پایتخت ', ['صفویان', 'افشاریان'], { tail: ' در این استان بود' })(200), 'پایتخت صفویان و افشاریان در این استان بود.')
  assert.equal(listFitting('', ['بلندی: ۵۲ متر', 'مصالح: آجر'], { sep: '؛ ' })(200), 'بلندی: ۵۲ متر؛ مصالح: آجر.')
})

test('wholeOrLeading keeps a fitting text whole and otherwise its first clauses', () => {
  assert.equal(wholeOrLeading('برج آجری است؛ کتیبه دارد.')(100), 'برج آجری است؛ کتیبه دارد.')
  assert.equal(wholeOrLeading('برج آجری است؛ کتیبه دارد.')(15), 'برج آجری است.')
})

test('opening keeps whole sentences that fit, else leading clauses', () => {
  const text = 'نخستین جمله است. دومین جمله بلندتر است.'
  assert.equal(opening(text)(100), text)
  assert.equal(opening(text)(20), 'نخستین جمله است.')
})
