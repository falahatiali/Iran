/* What the route heads of the Bustan and Golestan need (title, description, unit), apart from the books' prose:
 * heads run in the shared client entry, so importing ./index there would ship every page's text to every page. */
import type { SaadiBook } from './paths'

export const BOOK_HEADS: Record<SaadiBook, { title: string; description: string; unit: string }> = {
  bustan: {
    title: 'بوستان سعدی',
    description: 'بوستان سعدی کامل: دیباچه و هر ده باب، ۲۳۰ بخش و حکایت با متن کامل از گنجور، معنی بیت به بیت و خلاصهٔ هر بخش؛ با درآمدی مستند دربارهٔ کتاب و زندگی سعدی.',
    unit: 'بخش',
  },
  golestan: {
    title: 'گلستان سعدی',
    description: 'گلستان سعدی کامل: دیباچه و هر هشت باب، حکایت به حکایت با متن کامل از گنجور، معنی بند به بند و بیت به بیت و خلاصهٔ هر حکایت؛ با درآمدی مستند دربارهٔ کتاب و زندگی سعدی.',
    unit: 'حکایت',
  },
}
