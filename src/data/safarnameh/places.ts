/* The gazetteer of the illustrated Safarnameh. A place is on the map only if the text of its section names it (the
 * name is written as the text writes it; places.test.ts looks each one up). Where the site has the town in its own
 * city data (public/data/cities-index.json) the coordinates are those, and the test compares them; every other place
 * takes its coordinates from Wikidata, with the item recorded. A place whose identification or position is not safe
 * is marked «نامطمئن» and drawn as an open ring off the route; places we could not place from a source we can name
 * are left off and listed in OFF_MAP, with the reason. Nothing is guessed to make the route look complete. */

export type Source = { kind: 'site'; slug: string } | { kind: 'wikidata'; qid: string }
export type Vignette = 'caravan' | 'gate' | 'ship' | 'minaret' | 'pass'

export interface Place {
  id: string
  /** as the text writes it */
  name: string
  /** the name today, in Persian, and in Latin letters for the table of sources */
  modern: string
  latin: string
  lat: number
  lon: number
  source: Source
  certainty: 'sure' | 'uncertain'
  /** a plain note when the point is the nearest known place or the site is lost */
  note?: string
  /** the site's own city page, when the town has one */
  page?: string
  vignette?: Vignette
}
/** one stop of the journey: where the reader is when this section is open */
export interface Stop { place: string; section: number; /** a pattern that picks the sentence, when the bare name is also an ordinary word */ find?: string }

const wd = (qid: string) => ({ kind: 'wikidata', qid }) as const
const site = (slug: string) => ({ kind: 'site', slug }) as const
const P = (id: string, name: string, modern: string, latin: string, lat: number, lon: number, source: Source, extra: Partial<Place> = {}): Place =>
  ({ id, name, modern, latin, lat, lon, source, certainty: 'sure', ...(source.kind === 'site' ? { page: `/city/${source.slug}` } : {}), ...extra })

export const PLACES: readonly Place[] = [
  P('merv', 'مرو', 'مرو (ویرانه‌های ماری باستان، ترکمنستان)', 'Merv', 37.663, 62.193, wd('Q193325'), { vignette: 'gate' }),
  P('sarakhs', 'سرخس', 'سرخس', 'Sarakhs', 36.545, 61.1578, site('sarakhs')),
  P('nishapur', 'نیشابور', 'نیشابور', 'Nishapur', 36.2133, 58.7958, site('nishapur'), { vignette: 'gate' }),
  P('damghan', 'دامغان', 'دامغان', 'Damghan', 36.1681, 54.3481, site('damghan'), { vignette: 'minaret' }),
  P('semnan', 'سمنان', 'سمنان', 'Semnan', 35.5833, 53.3833, site('semnan')),
  P('ray', 'ری', 'ری (جنوب تهران)', 'Ray', 35.597, 51.434, wd('Q636188'), { vignette: 'pass' }),
  P('qazvin', 'قزوین', 'قزوین', 'Qazvin', 36.2854, 50.0041, site('qazvin')),
  P('sarab', 'سراب', 'سراب', 'Sarab', 37.9408, 47.5367, site('sarab')),
  P('tabriz', 'تبریز', 'تبریز', 'Tabriz', 38.0739, 46.2961, site('tabriz'), { vignette: 'gate' }),
  P('marand', 'مرند', 'مرند', 'Marand', 38.4328, 45.775, site('marand')),
  P('khoy', 'خوی', 'خوی', 'Khoy', 38.5517, 44.9595, site('khoy')),
  P('van', 'وان', 'وان', 'Van', 38.502, 43.417, wd('Q83061'), { certainty: 'uncertain', note: 'متن می‌نویسد «وان وسطان»؛ این‌که مقصود شهر وان باشد یا آبادی نزدیک آن، از متن روشن نمی‌شود.' }),
  P('ahlat', 'اخلاط', 'اخلاط (اهلات)', 'Ahlat', 38.754, 42.488, wd('Q400362')),
  P('bitlis', 'بطلیس', 'بدلیس', 'Bitlis', 38.4, 42.117, wd('Q83531')),
  P('mayyafariqin', 'میافارقین', 'سیلوان (دیاربکر)', 'Silvan', 38.137, 41.008, wd('Q945404'), { note: 'میافارقین باستان در حدود سیلوان امروزی بود.' }),
  P('amid', 'آمد', 'دیاربکر', 'Diyarbakır', 37.911, 40.237, wd('Q83387'), { vignette: 'gate' }),
  P('harran', 'حران', 'حران', 'Harran', 36.871, 39.025, wd('Q199547')),
  P('saruj', 'سروج', 'سوروچ', 'Suruç', 36.975, 38.424, wd('Q917836')),
  P('manbij', 'منبج', 'منبج', 'Manbij', 36.533, 37.95, wd('Q1146939')),
  P('aleppo', 'حلب', 'حلب', 'Aleppo', 36.2, 37.16, wd('Q41183'), { vignette: 'gate' }),
  P('maarra', 'معمره النعمان', 'معرة‌النعمان', 'Maarat al-Numan', 35.643, 36.668, wd('Q728226')),
  P('hama', 'حماة', 'حماه', 'Hama', 35.135, 36.75, wd('Q173545')),
  P('arqa', 'عرقه', 'عرقا', 'Arqa', 34.53, 36.04, wd('Q675858')),
  P('tripoli', 'طرابلس', 'طرابلس (لبنان)', 'Tripoli, Lebanon', 34.437, 35.834, wd('Q168954'), { vignette: 'ship' }),
  P('byblos', 'جبیل', 'جبیل', 'Byblos', 34.117, 35.65, wd('Q173532')),
  P('beirut', 'بیروت', 'بیروت', 'Beirut', 33.887, 35.513, wd('Q3820'), { vignette: 'ship' }),
  P('sidon', 'صیدا', 'صیدا', 'Sidon', 33.561, 35.376, wd('Q163490'), { vignette: 'ship' }),
  P('tyre', 'صور', 'صور', 'Tyre', 33.267, 35.2, wd('Q82070'), { vignette: 'ship' }),
  P('acre', 'عکه', 'عکا', 'Acre', 32.926, 35.084, wd('Q126084'), { vignette: 'ship' }),
  P('tiberias', 'طبریه', 'طبریا', 'Tiberias', 32.79, 35.525, wd('Q151920')),
  P('haifa', 'حیفا', 'حیفا', 'Haifa', 32.819, 34.999, wd('Q41621')),
  P('caesarea', 'قیساریه', 'قیساریه (کنار دریا)', 'Caesarea Maritima', 32.501, 34.892, wd('Q319242')),
  P('ramla', 'رمله', 'رمله', 'Ramla', 31.927, 34.862, wd('Q221447')),
  P('jerusalem', 'بیت المقدس', 'اورشلیم (قدس)', 'Jerusalem', 31.777, 35.234, wd('Q1218'), { vignette: 'minaret' }),
  P('bethlehem', 'بیت اللحم', 'بیت‌لحم', 'Bethlehem', 31.704, 35.206, wd('Q5776')),
  P('ashkelon', 'عسقلان', 'اشکلون', 'Ashkelon', 31.666, 34.566, wd('Q60956'), { vignette: 'ship' }),
  P('tinnis', 'تنیس', 'تنیس (شهری ازمیان‌رفته در دریاچهٔ منزله)', 'Tinnis', 31.2, 32.233, wd('Q116575'), { note: 'شهر از میان رفته است؛ نشانه بر جایی است که ویکی‌داده برای ویرانه‌هایش آورده.', vignette: 'ship' }),
  P('cairo', 'قاهره', 'قاهره', 'Cairo', 30.044, 31.236, wd('Q85'), { vignette: 'minaret' }),
  P('alexandria', 'اسکندریه', 'اسکندریه', 'Alexandria', 31.198, 29.892, wd('Q87'), { vignette: 'ship' }),
  P('medina', 'مدینه', 'مدینه', 'Medina', 24.47, 39.61, wd('Q35484'), { vignette: 'minaret' }),
  P('mecca', 'مکه', 'مکه', 'Mecca', 21.422, 39.826, wd('Q5806'), { vignette: 'minaret' }),
  P('asyut', 'اسیوط', 'اسیوط', 'Asyut', 27.187, 31.171, wd('Q29962')),
  P('qus', 'قوص', 'قوص', 'Qus', 25.917, 32.75, wd('Q1816589')),
  P('akhmim', 'اخمیم', 'اخمیم', 'Akhmim', 26.564, 31.746, wd('Q340572')),
  P('aswan', 'اسوان', 'اسوان', 'Aswan', 24.089, 32.9, wd('Q29888')),
  P('jeddah', 'جده', 'جده', 'Jeddah', 21.529, 39.161, wd('Q374365'), { vignette: 'ship' }),
  P('taif', 'طایف', 'طائف', 'Taif', 21.267, 40.417, wd('Q182640'), { vignette: 'pass' }),
  P('lahsa', 'لحسا', 'الاحساء (واحه)', 'Al-Hasa (Hofuf)', 25.361, 49.6, wd('Q27136'), { note: 'لحسا همان واحهٔ الاحساء است؛ نشانه بر شهر هفوف، شهر اصلی واحه، گذاشته شده.' }),
  P('basra', 'بصره', 'بصره', 'Basra', 30.515, 47.81, wd('Q48195'), { vignette: 'ship' }),
  P('abadan', 'آبادان', 'آبادان', 'Abadan', 30.3392, 48.3042, site('abadan'), { vignette: 'ship' }),
  P('arrajan', 'ارجان', 'ارجان (نزدیک بهبهان)', 'Arrajan', 30.5958, 50.2417, site('behbahan'), { certainty: 'uncertain', note: 'در داده‌های خود سایت «ارجان» نام دیگر بهبهان آمده، ولی شهر کهن ارجان در نزدیکی آن بود و جایش را نمی‌شناسیم؛ نشانه بر خود بهبهان است.' }),
  P('lordegan', 'لردگان', 'لردگان', 'Lordegan', 31.5097, 50.8283, site('lordegan'), { vignette: 'pass' }),
  P('isfahan', 'اصفهان', 'اصفهان', 'Isfahan', 32.6525, 51.6747, site('isfahan'), { vignette: 'minaret' }),
  P('tabas', 'طبس', 'طبس', 'Tabas', 33.5958, 56.9244, site('tabas')),
  P('qayen', 'قاین', 'قائن', 'Qaen', 33.7256, 59.1897, site('qaen')),
  P('marvrud', 'مروالرود', 'مرورود (شهری تاریخی کنار مرغاب)', 'Marw al-Rudh', 35.35, 63.2, wd('Q11935738'), { certainty: 'uncertain', note: 'ویکی‌داده برای این شهر تاریخی فقط جایی تقریبی دارد؛ نشانه نمودار نزدیکی است، نه جای دقیق.' }),
  P('balkh', 'بلخ', 'بلخ', 'Balkh', 36.758, 66.899, wd('Q182159'), { vignette: 'gate' }),
]

/** the journey, in the order of the text; sections never go back */
export const STOPS: readonly Stop[] = [
  { place: 'merv', section: 1 }, { place: 'sarakhs', section: 4 }, { place: 'nishapur', section: 4 },
  { place: 'damghan', section: 5 }, { place: 'semnan', section: 5 }, { place: 'ray', section: 6 }, { place: 'qazvin', section: 7 },
  { place: 'sarab', section: 11 }, { place: 'tabriz', section: 11 }, { place: 'marand', section: 13 }, { place: 'khoy', section: 13 },
  { place: 'van', section: 13 }, { place: 'ahlat', section: 13 }, { place: 'bitlis', section: 13 },
  { place: 'mayyafariqin', section: 14 }, { place: 'amid', section: 16, find: 'شهر آمد' }, { place: 'harran', section: 16 },
  { place: 'saruj', section: 18 }, { place: 'manbij', section: 18 }, { place: 'aleppo', section: 18 },
  { place: 'maarra', section: 19 }, { place: 'hama', section: 21 }, { place: 'arqa', section: 22 }, { place: 'tripoli', section: 22 },
  { place: 'byblos', section: 23 }, { place: 'beirut', section: 23 }, { place: 'sidon', section: 24 }, { place: 'tyre', section: 25 },
  { place: 'acre', section: 26 }, { place: 'tiberias', section: 28 }, { place: 'haifa', section: 29 }, { place: 'caesarea', section: 30 },
  { place: 'ramla', section: 31 }, { place: 'jerusalem', section: 32 }, { place: 'bethlehem', section: 34 },
  { place: 'ashkelon', section: 37 }, { place: 'tinnis', section: 37 }, { place: 'cairo', section: 38 }, { place: 'alexandria', section: 40 },
  { place: 'medina', section: 50 }, { place: 'mecca', section: 51 },
  { place: 'asyut', section: 53 }, { place: 'qus', section: 53 }, { place: 'akhmim', section: 54 }, { place: 'aswan', section: 54 },
  { place: 'jeddah', section: 57 }, { place: 'mecca', section: 58 },
  { place: 'taif', section: 66 }, { place: 'lahsa', section: 73 }, { place: 'basra', section: 80 }, { place: 'abadan', section: 89 },
  { place: 'arrajan', section: 92 }, { place: 'lordegan', section: 93 }, { place: 'isfahan', section: 94 }, { place: 'tabas', section: 96 },
  { place: 'qayen', section: 98 }, { place: 'sarakhs', section: 99 }, { place: 'marvrud', section: 99 }, { place: 'balkh', section: 100 },
]

/** names the text gives but that are not on the map, each with the reason; the test checks that the name is in its section */
export const OFF_MAP: readonly { name: string; section: number; why: string }[] = [
  { name: 'برکری', section: 13, why: 'جایی که ناصرخسرو «برکری» می‌نامد را به یقین با شهر امروزی یکی نمی‌دانیم و منبعی برای مختصاتش نداریم.' },
  { name: 'ارزن', section: 14, why: 'شهر «ارزن» از میان رفته است و منبعی با مختصات برای آن نیافتیم.' },
  { name: 'شمیران', section: 10, why: 'مقصود قلعه‌ای در ولایت دیلم است، نه شمیران تهران؛ منبعی با مختصات برای آن نیافتیم.' },
  { name: 'عیذاب', section: 56, why: 'بندر عیذاب از میان رفته؛ مختصاتی از منبعی که بتوانیم نام ببریم برایش نگرفتیم.' },
  { name: 'فلج', section: 69, why: 'نام جایی در عربستان مرکزی است و جای دقیقش را از منبعی روشن نگرفتیم.' },
  { name: 'یمامه', section: 72, why: 'نامی برای یک ناحیه است، نه یک شهر؛ نقطه‌ای برایش نمی‌گذاریم.' },
  { name: 'ابله', section: 86, why: 'شهر ابله از میان رفته و جایش را نمی‌دانیم.' },
  { name: 'مهروبان', section: 91, why: 'جای دقیق این بندر کهن را از منبعی روشن نگرفتیم.' },
]

export const placeById = (id: string): Place => PLACES.find((p) => p.id === id)!
