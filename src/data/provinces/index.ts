/** «ایران من»: one skeleton page per province (31). Every figure here has a source:
 * population is the 1395 (2016) general census of the Statistical Centre of Iran, as cited in each
 * province's Wikipedia article; area, county count and the dated notes are read from that article
 * (revision pinned in `wikiRev`) and from the "Provinces of Iran" table (PROVINCES_TABLE_REV).
 * `places` are cities and sites inside the province, used only to find this site's own pages about them.
 * Names that also mean something else on this site are left out: «ایلام» is also ancient Elam, and
 * «کردستان» in the sources is the wider historical region, not the province.
 * Names and slugs are shared with the Dey 1404 memorial (PROVINCE_SLUGS). */
import { PROVINCE_SLUGS } from '../dey1404'

export interface Province {
  slug: string
  /** provincial capital (مرکز استان) */
  capital: string
  /** 1395 (2016) census */
  population: number
  /** km², rounded */
  area: number
  counties: number
  /** English Wikipedia article title and the revision the figures were read from */
  wiki: string
  wikiRev: number
  /** dated changes of name or border, translated from the article's table */
  notes: string[]
  /** cities and sites in the province, matched as whole words against this site's data */
  places: string[]
}

export const PROVINCES_TABLE_REV = 1389316560
export const CENSUS_YEAR = { fa: '۱۳۹۵', en: 2016 } as const

const rows: Province[] = [
  { slug: 'tehran', capital: 'تهران', population: 13267637, area: 18814, counties: 16, wiki: 'Tehran province', wikiRev: 1386718294, notes: ["تا ۱۹۸۶ میلادی بخشی از استان مرکزی بود."], places: ["تهران", "ری", "شهر ری", "ورامین", "دماوند"] },
  { slug: 'isfahan', capital: 'اصفهان', population: 5120850, area: 107018, counties: 28, wiki: 'Isfahan province', wikiRev: 1376241166, notes: [], places: ["اصفهان", "سپاهان", "کاشان", "نطنز", "نائین"] },
  { slug: 'razavi-khorasan', capital: 'مشهد', population: 6434501, area: 118884, counties: 34, wiki: 'Razavi Khorasan province', wikiRev: 1387143288, notes: ["در ۸ مهر ۱۳۸۳ (۲۹ سپتامبر ۲۰۰۴) استان خراسان به سه استان خراسان شمالی، رضوی و جنوبی تقسیم شد."], places: ["مشهد", "توس", "طوس", "نیشابور", "سبزوار", "تربت حیدریه"] },
  { slug: 'alborz', capital: 'کرج', population: 2712400, area: 5833, counties: 7, wiki: 'Alborz province', wikiRev: 1374586947, notes: ["تا ۲ تیر ۱۳۸۹ (۲۳ ژوئن ۲۰۱۰) بخشی از استان تهران بود."], places: ["کرج"] },
  { slug: 'gilan', capital: 'رشت', population: 2530696, area: 14042, counties: 17, wiki: 'Gilan province', wikiRev: 1375439737, notes: [], places: ["رشت", "لاهیجان", "فومن", "دیلمان", "گیلان"] },
  { slug: 'fars', capital: 'شیراز', population: 4851274, area: 122608, counties: 37, wiki: 'Fars province', wikiRev: 1389316525, notes: [], places: ["شیراز", "پاسارگاد", "تخت‌جمشید", "تخت جمشید", "پارسه", "استخر", "نقش رستم", "فیروزآباد", "بیشاپور", "اردشیرخوره"] },
  { slug: 'mazandaran', capital: 'ساری', population: 3283582, area: 23833, counties: 22, wiki: 'Mazandaran province', wikiRev: 1388289657, notes: [], places: ["ساری", "آمل", "طبرستان", "مازندران"] },
  { slug: 'kermanshah', capital: 'کرمانشاه', population: 1952434, area: 24998, counties: 14, wiki: 'Kermanshah province', wikiRev: 1383581910, notes: ["استان و شهر کرمانشاه از ۱۹۵۰ تا ۱۹۷۹ میلادی «کرمانشاهان» و از ۱۹۷۹ تا ۱۹۹۵ «باختران» خوانده می‌شدند."], places: ["کرمانشاه", "بیستون", "طاق بستان", "کنگاور"] },
  { slug: 'markazi', capital: 'اراک', population: 1429475, area: 29127, counties: 12, wiki: 'Markazi province', wikiRev: 1376412738, notes: [], places: ["اراک", "سلطان‌آباد", "ساوه"] },
  { slug: 'khuzestan', capital: 'اهواز', population: 4710509, area: 64055, counties: 30, wiki: 'Khuzestan province', wikiRev: 1387009410, notes: [], places: ["اهواز", "شوش", "شوشتر", "دزفول", "جندی‌شاپور", "گندی‌شاپور", "چغازنبیل", "چغا زنبیل", "خوزستان", "ایذه"] },
  { slug: 'qazvin', capital: 'قزوین', population: 1273761, area: 15567, counties: 6, wiki: 'Qazvin province', wikiRev: 1376561715, notes: ["در ۱۱ دی ۱۳۷۵ (۳۱ دسامبر ۱۹۹۶) شهرستان‌های قزوین و تاکستان از استان زنجان جدا شدند و استان قزوین را ساختند."], places: ["قزوین"] },
  { slug: 'golestan', capital: 'گرگان', population: 1868819, area: 20367, counties: 14, wiki: 'Golestan province', wikiRev: 1380242345, notes: ["در ۱۰ خرداد ۱۳۷۶ (۳۱ مه ۱۹۹۷) شهرستان‌های علی‌آباد، گنبد کاووس، گرگان، کردکوی، مینودشت و ترکمن از مازندران جدا شدند و استان گلستان را ساختند.", "گرگان تا ۱۹۳۷ میلادی استرآباد نام داشت."], places: ["گرگان", "استرآباد", "گنبد کاووس", "گنبد قابوس", "جرجان"] },
  { slug: 'lorestan', capital: 'خرم‌آباد', population: 1760649, area: 28294, counties: 12, wiki: 'Lorestan province', wikiRev: 1384998779, notes: [], places: ["خرم‌آباد", "لرستان"] },
  { slug: 'hormozgan', capital: 'بندرعباس', population: 1776415, area: 70697, counties: 13, wiki: 'Hormozgan province', wikiRev: 1381759704, notes: ["تا ۱۹۷۷ میلادی «بنادر و جزایر دریای عمان» نام داشت."], places: ["بندرعباس", "جزیرهٔ هرمز", "گمبرون", "قشم"] },
  { slug: 'kerman', capital: 'کرمان', population: 3164718, area: 183285, counties: 25, wiki: 'Kerman province', wikiRev: 1386938536, notes: [], places: ["کرمان", "بم", "جیرفت", "رفسنجان", "سیرجان"] },
  { slug: 'north-khorasan', capital: 'بجنورد', population: 863092, area: 28434, counties: 10, wiki: 'North Khorasan province', wikiRev: 1376937801, notes: ["در ۸ مهر ۱۳۸۳ (۲۹ سپتامبر ۲۰۰۴) استان خراسان به سه استان خراسان شمالی، رضوی و جنوبی تقسیم شد."], places: ["بجنورد"] },
  { slug: 'chaharmahal-bakhtiari', capital: 'شهرکرد', population: 947763, area: 16332, counties: 12, wiki: 'Chaharmahal and Bakhtiari province', wikiRev: 1384109708, notes: ["تا ۱۹۷۳ میلادی بخشی از استان اصفهان بود."], places: ["شهرکرد"] },
  { slug: 'hamadan', capital: 'همدان', population: 1738234, area: 19493, counties: 10, wiki: 'Hamadan province', wikiRev: 1376079285, notes: [], places: ["همدان", "هگمتانه", "اکباتان"] },
  { slug: 'ilam', capital: 'ایلام', population: 580158, area: 20164, counties: 12, wiki: 'Ilam province', wikiRev: 1381724509, notes: [], places: [] },
  { slug: 'bushehr', capital: 'بوشهر', population: 1163400, area: 22743, counties: 10, wiki: 'Bushehr province', wikiRev: 1373615409, notes: ["تا ۱۹۷۷ میلادی «خلیج فارس» نام داشت."], places: ["بوشهر", "سیراف", "ریشهر"] },
  { slug: 'zanjan', capital: 'زنجان', population: 1057461, area: 21773, counties: 8, wiki: 'Zanjan province', wikiRev: 1378491914, notes: [], places: ["زنجان", "سلطانیه"] },
  { slug: 'semnan', capital: 'سمنان', population: 702360, area: 97491, counties: 8, wiki: 'Semnan province', wikiRev: 1376844865, notes: [], places: ["سمنان", "دامغان", "شاهرود"] },
  { slug: 'ardabil', capital: 'اردبیل', population: 1270420, area: 17800, counties: 12, wiki: 'Ardabil province', wikiRev: 1374691808, notes: ["تا ۱۹۹۳ میلادی بخشی از استان آذربایجان شرقی بود."], places: ["اردبیل"] },
  { slug: 'yazd', capital: 'یزد', population: 1138533, area: 76469, counties: 12, wiki: 'Yazd province', wikiRev: 1378310930, notes: ["در ۲۰۰۲ میلادی شهرستان طبس (۵۵٬۳۴۴ کیلومتر مربع) از استان خراسان به استان یزد پیوست."], places: ["یزد", "طبس"] },
  { slug: 'sistan-baluchestan', capital: 'زاهدان', population: 2775014, area: 180726, counties: 26, wiki: 'Sistan and Baluchestan province', wikiRev: 1388835748, notes: ["تا ۱۹۸۶ میلادی «بلوچستان و سیستان» نام داشت."], places: ["زاهدان", "زابل", "سیستان", "بلوچستان", "شهر سوخته"] },
  { slug: 'east-azerbaijan', capital: 'تبریز', population: 3909652, area: 45650, counties: 23, wiki: 'East Azerbaijan province', wikiRev: 1375808640, notes: [], places: ["تبریز", "مراغه", "مرند", "جلفا"] },
  { slug: 'qom', capital: 'قم', population: 1292283, area: 11526, counties: 3, wiki: 'Qom province', wikiRev: 1376579684, notes: ["تا ۱۹۹۵ میلادی قم یکی از شهرستان‌های استان تهران بود."], places: ["قم"] },
  { slug: 'kurdistan', capital: 'سنندج', population: 1603011, area: 29137, counties: 10, wiki: 'Kurdistan province', wikiRev: 1376580806, notes: [], places: ["سنندج"] },
  { slug: 'kohgiluyeh-boyerahmad', capital: 'یاسوج', population: 713052, area: 15504, counties: 9, wiki: 'Kohgiluyeh and Boyer-Ahmad province', wikiRev: 1376425407, notes: ["تا ۱۹۹۰ میلادی «بویراحمدی و کهگیلویه» نام داشت."], places: ["یاسوج", "دهدشت"] },
  { slug: 'west-azerbaijan', capital: 'ارومیه', population: 3265219, area: 37437, counties: 20, wiki: 'West Azerbaijan province', wikiRev: 1387052936, notes: ["در دوران پهلوی شهر ارومیه «رضائیه» نام داشت."], places: ["ارومیه", "رضائیه", "تخت سلیمان", "ماکو", "خوی", "چالدران"] },
  { slug: 'south-khorasan', capital: 'بیرجند', population: 768898, area: 151913, counties: 12, wiki: 'South Khorasan province', wikiRev: 1376882930, notes: ["در ۸ مهر ۱۳۸۳ (۲۹ سپتامبر ۲۰۰۴) استان خراسان به سه استان خراسان شمالی، رضوی و جنوبی تقسیم شد."], places: ["بیرجند", "قائن"] },
]

const NAMES: Record<string, string> = Object.fromEntries(Object.entries(PROVINCE_SLUGS).map(([fa, slug]) => [slug, fa]))

export type ProvinceEntry = Province & { name: string }

/** All 31 provinces, in alphabetical Persian order. */
export const provinces: ProvinceEntry[] = rows
  .map((p) => ({ ...p, name: NAMES[p.slug] }))
  .sort((a, b) => a.name.localeCompare(b.name, 'fa'))

export const getProvince = (slug: string): ProvinceEntry | undefined => provinces.find((p) => p.slug === slug)
export const provincePath = (slug: string) => `/province/${slug}`
export const PROVINCES_PATH = '/provinces'
export const wikiUrl = (p: Pick<Province, 'wiki' | 'wikiRev'>) => `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(p.wiki.replace(/ /g, '_'))}&oldid=${p.wikiRev}`
