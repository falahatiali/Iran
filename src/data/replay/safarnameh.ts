/* The first series of «نامه می‌رسد»: Nasir Khusraw's Safarnameh, the account of his seven years of travel (437 to 444
 * of the Hijri calendar) from Balkh by way of Syria, Jerusalem, Egypt and Mecca, and home. Only passages that carry a
 * full date in their own words are used (a day of the month, the month and the year); each is a whole section of the
 * book, quoted without a change from the text in src/data/safarnameh/sections (scripts/replay-safarnameh.ts). The days come
 * from the dates the text gives, on the civil Hijri calendar (lib/replay/engine.ts, hijriDay): a count that may be a
 * day or two off, divided by the scale of 7. */
import { hijriDay, type Instalment, type Series } from '../../lib/replay/engine'
import { DATED } from './safarnameh.sections'
import s3 from '../safarnameh/sections/3.json'
import s5 from '../safarnameh/sections/5.json'
import s7 from '../safarnameh/sections/7.json'
import s8 from '../safarnameh/sections/8.json'
import s11 from '../safarnameh/sections/11.json'
import s14 from '../safarnameh/sections/14.json'
import s16 from '../safarnameh/sections/16.json'
import s18 from '../safarnameh/sections/18.json'
import s21 from '../safarnameh/sections/21.json'
import s26 from '../safarnameh/sections/26.json'
import s36 from '../safarnameh/sections/36.json'
import s53 from '../safarnameh/sections/53.json'
import s56 from '../safarnameh/sections/56.json'
import s66 from '../safarnameh/sections/66.json'
import s80 from '../safarnameh/sections/80.json'
import s94 from '../safarnameh/sections/94.json'
import s100 from '../safarnameh/sections/100.json'

/** only the dated sections are bundled here; the book loads the others one at a time */
export const SAFARNAMEH_TEXT: Record<number, { title: string; text: string }> = { 3: s3, 5: s5, 7: s7, 8: s8, 11: s11, 14: s14, 16: s16, 18: s18, 21: s21, 26: s26, 36: s36, 53: s53, 56: s56, 66: s66, 80: s80, 94: s94, 100: s100 }

const MONTHS = ['محرم', 'صفر', 'ربیع‌الاول', 'ربیع‌الآخر', 'جمادی‌الاول', 'جمادی‌الآخر', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذی‌القعده', 'ذی‌الحجه']
const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])

/** editor's notes: only what the passage itself says, put plainly */
const NOTES: Record<number, string> = {
  3: '«سنه سبع و ثلثین و اربعمایه» یعنی سال ۴۳۷ هجری قمری؛ خود متن هم عدد را کنارش نوشته است.',
}

const instalments: Instalment[] = DATED.map(([n, y, m, d, anchor]) => ({
  id: `s${n}`,
  day: hijriDay(y, m, d),
  dateLabel: `${fa(d)} ${MONTHS[m - 1]} ${fa(y)} هجری قمری`,
  anchor,
  title: SAFARNAMEH_TEXT[n].title,
  text: SAFARNAMEH_TEXT[n].text,
  locator: `سفرنامه، بخش ${fa(n)}`,
  url: `https://ganjoor.net/naserkhosro/safarname/sh${n}`,
  ...(NOTES[n] ? { note: NOTES[n] } : {}),
}))

export const safarnameh: Series = {
  id: 'safarnameh',
  title: 'سفرنامهٔ ناصرخسرو، به همان فاصله‌ها',
  subtitle: 'هفت سال راه از بلخ تا مصر و مکه و بازگشت، هر بخش در روزی که خود ناصرخسرو نوشته است',
  blurb: 'ناصرخسرو در سفرنامه‌اش بارها روز و ماه و سال را می‌نویسد. این سفر را با او می‌روی: از روزی که شروع کنی، هر بخش پس از همان فاصله‌ای می‌رسد که میان تاریخ‌های خود متن است. بخش فردا را امروز نمی‌شود باز کرد.',
  source: {
    work: 'سفرنامه',
    author: 'ناصرخسرو قبادیانی',
    edition: 'متن از گنجور، دستهٔ «سفرنامه» (منبع نام‌برده در گنجور: کتابخانهٔ تصوف)؛ ویراستار و چاپ را گنجور نام نمی‌برد و ما هم از خود نمی‌گوییم',
    url: 'https://ganjoor.net/naserkhosro/safarname/',
    rights: 'متن کهن و در مالکیت عمومی است',
  },
  scale: 7,
  instalments,
}
