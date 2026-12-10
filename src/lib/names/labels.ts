/* Words of «نام تو در تاریخ» pages: language names of the etymology, genders, the share text and the paths. */
import type { NameEntry, NameGender } from '../../data/names/types'
import { ogImage } from '../og/card'

/** Wiktionary language codes the dataset uses; an unknown code is shown as it is */
export const LANGUAGE: Record<string, string> = {
  pal: 'پارسی میانه (پهلوی)', peo: 'پارسی باستان', ae: 'اوستایی', xpr: 'پارتی', 'fa-cls': 'فارسی کلاسیک',
  'xme-old': 'مادی باستان', sog: 'سغدی', 'ira-old': 'ایرانی باستان', 'ira-mid': 'ایرانی میانه', sdh: 'کردی جنوبی',
  mzn: 'مازندرانی', ckb: 'کردی سورانی', xbc: 'باختری', kho: 'ختنی', 'ira-pro': 'ایرانی آغازین', 'iir-pro': 'هندوایرانی آغازین',
}
export const languageName = (code: string) => LANGUAGE[code] ?? code

export const GENDER: Record<NameGender, string> = { male: 'نام پسرانه', female: 'نام دخترانه', unisex: 'نام پسرانه و دخترانه' }

export const NAME_HOME = '/name'
export const namePath = (slug: string) => `${NAME_HOME}/${slug}`
export const nameSearchPath = (q: string) => `${NAME_HOME}?q=${encodeURIComponent(q)}`
export const nameCardImage = (slug: string) => ogImage('name', slug)
export const NAME_COVER = ogImage('name', 'cover')

/** what a reader sends with the link */
export const shareText = (n: Pick<NameEntry, 'name' | 'meaning'>) =>
  `نام «${n.name}»${n.meaning ? ` یعنی «${n.meaning}»` : ''}؛ ریشه‌اش، صورت کهنش و جایش در تاریخ ایران. نام تو چه می‌گوید؟`

/** a name that leads to a page, for the search page's lists; ordered as the reader expects to find them */
export const POPULAR = ['کوروش', 'داریوش', 'آناهیتا', 'سیاوش', 'رستم', 'تهمینه', 'آرش', 'ماندانا', 'شیرین', 'بهرام', 'آتوسا', 'فریدون', 'منیژه', 'رودابه', 'سهراب', 'گردآفرید', 'میترا', 'اردشیر', 'پوران', 'کاوه', 'بیژن', 'فرنگیس', 'ناهید', 'مهرداد']
