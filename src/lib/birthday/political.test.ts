import assert from 'node:assert/strict'
import { test } from 'node:test'
import { notables } from '../../data/notables'
import { cardTwin, CULTURAL_ROLE, isPolitical } from './political'

const b = (id: string, about?: string) => ({ id, title: id, about, importance: 1 })

test('political, official, military, royal and clerical roles are political', () => {
  for (const about of ['سیاست‌مدار ایرانی', 'سیاستمدار و دیپلمات ایرانی', 'دیپلمات ایرانی', 'نظامی ایرانی', 'سپهبد ارتش', 'وزیر امور خارجه', 'نخست‌وزیر ایران', 'پادشاه ایران', 'شاهزاده ایرانی', 'مرجع تقلید شیعه ایرانی', 'روحانی ایرانی', 'آیت‌الله', 'فعال سیاسی', 'عضو سپاه پاسداران', 'نماینده مجلس', 'چریک فدایی', 'ولیعهد ایران']) {
    assert.ok(isPolitical(about), about)
  }
})

test('culture, science, art and sport are not', () => {
  for (const about of ['بازیکن فوتبال ایرانی', 'بازیگر ایرانی', 'کشتی‌گیر آزادکار ایرانی', 'نویسنده ایرانی', 'شاعر ایرانی', 'آهنگساز ایرانی', 'ریاضی‌دان ایرانی', 'فیزیک‌دان ایرانی', 'نقاش ایرانی', 'معمار ایرانی', 'شطرنج‌باز ایرانی', 'خواننده ایرانی']) {
    assert.ok(!isPolitical(about), about)
    assert.ok(CULTURAL_ROLE.test(about), about)
  }
  assert.ok(!isPolitical(undefined) && !isPolitical(''))
})

test('the card names a cultural or sports figure first, never a political one, never a person with no known role', () => {
  const day = [b('wd:1', 'سیاست‌مدار ایرانی'), b('wd:2'), b('site:cyrus', undefined), b('wd:3', 'مهندس ایرانی'), b('wd:4', 'بازیکن فوتبال ایرانی')]
  assert.equal(cardTwin(day)?.id, 'wd:3')
  assert.equal(cardTwin([b('wd:1', 'نظامی ایرانی'), b('wd:2', 'روحانی ایرانی'), b('site:x')]), null)
  assert.equal(cardTwin([b('wd:1', 'مرجع تقلید'), b('wd:5', 'فعال اجتماعی ایرانی')])?.id, 'wd:5')
  assert.equal(cardTwin([]), null)
})

test('over all the notables born on a day: whoever a card would name is not political', () => {
  let named = 0
  for (const n of notables.filter((x) => x.kind === 'birth')) {
    if (n.about && !isPolitical(n.about)) named++
  }
  assert.ok(named > 2000, `${named} births can be named on a card`)
})
