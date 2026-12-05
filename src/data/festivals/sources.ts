import type { FestivalSource } from './types'

/** The bibliography of the festivals section. Every id here is cited at least once (tested), with a page,
 * chapter or section locator at the point of use. Encyclopaedia Iranica entries are cited by their section. */
const iranica = (id: string, author: string, title: string, year: string, slug: string): FestivalSource => ({
  id, author, title: `${title}، دانشنامهٔ ایرانیکا (Encyclopaedia Iranica)`, year, url: `https://www.iranicaonline.org/articles/${slug}/`, kind: 'encyclopedia',
})

export const SOURCES: FestivalSource[] = [
  { id: 'biruni', author: 'ابوریحان بیرونی', title: 'الآثار الباقیة عن القرون الخالیة، ترجمهٔ انگلیسی ادوارد زاخائو: The Chronology of Ancient Nations', year: 'لندن، ۱۸۷۹ (متن عربی حدود ۳۹۰ ه.ق.)', url: 'https://archive.org/details/chronologyofanci00biru', kind: 'primary' },
  { id: 'shahnameh', author: 'فردوسی', title: 'شاهنامه، متن گنجور بر پایهٔ چاپ مسکو', year: 'گنجور', url: 'https://ganjoor.net/ferdousi/shahname/', kind: 'primary' },
  iranica('nowruz-i', 'Mary Boyce', 'NOWRUZ i. In the Pre-Islamic Period', 'برخط', 'nowruz-i'),
  iranica('nowruz-ii', 'A. Shapur Shahbazi', 'NOWRUZ ii. In the Islamic Period', 'برخط', 'nowruz-ii'),
  iranica('nowruz-iii', 'Simone Cristoforetti', 'NOWRUZ iii. In the Iranian Calendar', 'برخط', 'nowruz-iii'),
  iranica('haft-sin', 'A. Shapur Shahbazi', 'HAFT SIN', '۲۰۰۲', 'haft-sin'),
  iranica('cahar-sanba', 'ʿA.-A. Saʿīdī Sīrjānī & M. Kasheff', 'ČAHĀRŠANBA-SŪRĪ', '۱۹۹۰', 'caharsanba-suri'),
  iranica('frawardigan', 'William W. Malandra', 'FRAWARDĪGĀN', '۲۰۰۰', 'frawardigan'),
  iranica('festivals-i', 'Mary Boyce', 'FESTIVALS i. Zoroastrian', '۱۹۹۹', 'festivals-i'),
  iranica('gahanbar', 'Mary Boyce', 'GĀHĀNBĀR', '۲۰۰۰', 'gahanbar'),
  iranica('mehragan', 'Simone Cristoforetti', 'MEHRAGĀN', 'برخط', 'mehragan'),
  iranica('sada', 'Anna Krasnowolska', 'SADA FESTIVAL', '۲۰۰۹', 'sada-festival'),
  iranica('cella', 'Mahmoud Omidsalar', 'ČELLA', '۱۹۹۰', 'cella-term-referring-to-any-forty-day-period'),
  iranica('aras', 'Ahmad Tafażżolī & William L. Hanaway', 'ĀRAŠ', '۱۹۸۶', 'aras-avestan-erexsa'),
  iranica('tistrya', 'Antonio Panaino', 'TIŠTRYA', '۲۰۰۵', 'tistrya'),
  iranica('hosang', 'A. Shapur Shahbazi', 'HŌŠANG', '۲۰۰۴', 'hosang'),
  iranica('kusa', 'Anna Krasnowolska', 'KŪSA', '۲۰۰۶', 'kusa'),
  iranica('bahmanjana', 'Ẕabīḥ-Allāh Ṣafā', 'BAHMANJANA', '۱۹۸۸', 'bahmanjana'),
  iranica('abrizagan', 'Mary Boyce', 'ĀBRĪZAGĀN', '۱۹۸۳', 'abrizagan'),
  iranica('ardwahist', 'Mary Boyce', 'ARDWAHIŠT', '۱۹۸۶', 'ardwahist'),
  iranica('hordad', 'Antonio Panaino', 'HORDĀD', '۲۰۰۴', 'hordad'),
  iranica('sahrewar', 'William W. Malandra', 'ŠAHREWAR', '۲۰۰۰', 'sahrewar'),
  iranica('aban', 'Mary Boyce', 'ĀBĀN', '۱۹۸۲', 'aban'),
  iranica('adur', 'Mary Boyce', 'ĀDUR', '۱۹۸۳', 'adur'),
  { id: 'unesco-sada', author: 'یونسکو', title: 'Sadeh/Sada celebration، فهرست میراث ناملموس بشری', year: '۲۰۲۳', url: 'https://ich.unesco.org/en/RL/sadeh-sada-celebration-01713', kind: 'unesco' },
  { id: 'unesco-yalda', author: 'یونسکو', title: 'Yaldā/Chella، فهرست میراث ناملموس بشری', year: '۲۰۲۲', url: 'https://ich.unesco.org/en/RL/yald-chella-01877', kind: 'unesco' },
  { id: 'unesco-mehregan', author: 'یونسکو', title: 'Ceremony of Mehregan، فهرست میراث ناملموس بشری', year: '۲۰۲۴', url: 'https://ich.unesco.org/en/RL/ceremony-of-mehregan-02144', kind: 'unesco' },
  { id: 'un-nowruz', author: 'سازمان ملل متحد', title: 'International Day of Nowruz, 21 March', year: 'برگهٔ رسمی روزهای جهانی', url: 'https://www.un.org/en/observances/international-nowruz-day', kind: 'official' },
  { id: 'cgie-sizdah', author: 'الهام زارع', title: '«سیزده‌به‌در»، دانشنامهٔ فرهنگ مردم ایران، مرکز دائرةالمعارف بزرگ اسلامی', year: 'cgie.org.ir', url: 'https://www.cgie.org.ir/fa/article/257796/', kind: 'encyclopedia' },
]

export const SOURCE_BY_ID: ReadonlyMap<string, FestivalSource> = new Map(SOURCES.map((s) => [s.id, s]))
