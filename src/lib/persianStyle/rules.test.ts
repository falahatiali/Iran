import assert from 'node:assert/strict'
import { test } from 'node:test'
import { straightQuotes, arabicDigits, arabicYehKaf, ezafeYeh, hehYehLigature, latinDigits, spaceAfterPunct, spaceBeforePunct, zwnjMi, zwnjPlural, normalizePersian } from './rules'
import type { Rule } from './types'

const Z = '\u200C'
const flags = (rule: Rule, text: string) => rule.check(text).map((f) => f.match)
const fixes = (rule: Rule, text: string) => rule.fix!(text)

test('Arabic yeh, alef maksura and kaf become Persian; Persian text is left alone', () => {
  assert.deepEqual(flags(arabicYehKaf, 'علي و كتاب و على'), ['ي', 'ك', 'ى'])
  assert.equal(fixes(arabicYehKaf, 'علي و كتاب و على'), 'علی و کتاب و علی')
  assert.deepEqual(flags(arabicYehKaf, 'علی و کتاب'), [])
})

test('Arabic-Indic digits become Persian in prose; a digit table in parsing code is not prose', () => {
  assert.equal(fixes(arabicDigits, 'سال ١٣٥٧'), 'سال ۱۳۵۷')
  assert.deepEqual(flags(arabicDigits, '٠١٢٣٤٥٦٧٨٩'), [])
})

test('ezafe after silent heh is written هٔ, not ه‌ی or ه ی or the one-letter ۀ', () => {
  assert.equal(fixes(ezafeYeh, `خانه${Z}ی کوروش و نامه ی او`), 'خانهٔ کوروش و نامهٔ او')
  // the indefinite «ـه‌ای» and a following word that starts with ی are something else
  assert.deepEqual(flags(ezafeYeh, `خانه${Z}ای بزرگ و نامه یکی بود`), [])
  assert.equal(fixes(hehYehLigature, 'خانۀ ما'), 'خانهٔ ما')
})

test('no space before Persian punctuation; a spaced ellipsis for a gap in a text stays', () => {
  assert.equal(fixes(spaceBeforePunct, 'کوروش ، شاه بود . چرا ؟'), 'کوروش، شاه بود. چرا؟')
  assert.deepEqual(flags(spaceBeforePunct, 'مردم بابل [و . . .]، و یوغ'), [])
  assert.deepEqual(flags(spaceBeforePunct, 'Rogers 1912 .'), [])
})

test('one space after the Persian comma and semicolon', () => {
  assert.equal(fixes(spaceAfterPunct, 'شاعر،ادیب؛نویسنده'), 'شاعر، ادیب؛ نویسنده')
  assert.deepEqual(flags(spaceAfterPunct, 'شاعر، ادیب'), [])
})

test('می/نمی joins its verb with a ZWNJ, spaced or glued; nouns and «می» meaning wine are left alone', () => {
  assert.equal(fixes(zwnjMi, 'می شود و میکند و نمی دانست و نمیتوان'), `می${Z}شود و می${Z}کند و نمی${Z}دانست و نمی${Z}توان`)
  assert.deepEqual(flags(zwnjMi, 'میدان و میراث و میزان'), [])
  assert.deepEqual(flags(zwnjMi, 'به می مست کنید'), [])
  assert.deepEqual(flags(zwnjMi, `شَمی در موزه و می${Z}شود`), [])
})

test('plural ها/های and ترین join with a ZWNJ; the interjection «های و هو» stays', () => {
  assert.equal(fixes(zwnjPlural, 'کتاب ها و بزرگ ترین'), `کتاب${Z}ها و بزرگ${Z}ترین`)
  assert.deepEqual(flags(zwnjPlural, 'از های و هو'), [])
  assert.deepEqual(flags(zwnjPlural, 'تنها و آنها'), [])
})

test('Latin digits in Persian prose become Persian; Latin references, URLs, formulas and footnote markup keep theirs', () => {
  assert.equal(fixes(latinDigits, 'در سال 1357 و 3.5 درصد و 1,000 تن'), 'در سال ۱۳۵۷ و ۳٫۵ درصد و ۱٬۰۰۰ تن')
  assert.equal(fixes(latinDigits, 'موزهٔ بریتانیا، 113886'), 'موزهٔ بریتانیا، ۱۱۳۸۸۶')
  for (const keep of ['استوانه (BM 90920)', 'به گفتهٔ Rogers 1912 چنین است', 'نشانی https://ganjoor.net/hafez/ghazal/sh12 را ببینید',
    'معادلهٔ x³ + 200x = 20x² + 2000 رسید', 'معنای آن نداشت.[12]', 'the year 1357 only', 'کد v2 را']) {
    assert.deepEqual(flags(latinDigits, keep), [], keep)
  }
})

test('Persian is quoted with «», not straight double quotes; Latin quotes stay', () => {
  assert.equal(fixes(straightQuotes, 'او گفت "دریا" و رفت'), 'او گفت «دریا» و رفت')
  assert.deepEqual(flags(straightQuotes, 'the "sea" مثال'), [])
  assert.deepEqual(flags(straightQuotes, 'dl[aria-label="زمان مانده"], :text("امروز جشن است")'), [])
  assert.deepEqual(flags(straightQuotes, '<p style="a:b">اگر دکمه کار نکرد</p>'), [])
})

test('BCE takes its closing dot in prose; a computed label that ends at پ.م is left alone', () => {
  assert.equal(normalizePersian('با صلح شاه (۳۸۷ پ.م) شهرها'), 'با صلح شاه (۳۸۷ پ.م.) شهرها')
  assert.equal(normalizePersian('از حدود ۱۴۰ پ.م تا ۲۲۴ م'), 'از حدود ۱۴۰ پ.م. تا ۲۲۴ م')
  assert.equal(normalizePersian('۵۵۰ پ.م. بود'), '۵۵۰ پ.م. بود')
  assert.equal(normalizePersian(' پ.م'), ' پ.م')
})
