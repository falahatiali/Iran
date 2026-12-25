/** The bibliography of the houses pages. `read: true` means the text itself was read for these pages (the Iranica
 * entries from their archived copies, the ancient authors in the named public-domain translations); `read: false`
 * means the work is cited through another source that names it, and the page says so. Nothing is cited unseen as seen. */
import type { HouseSource } from './types'

const IR = 'https://www.iranicaonline.org/articles/'
const LACUS = 'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/'

export const houseSources: readonly HouseSource[] = [
  { id: 'db', author: 'داریوش بزرگ', title: 'کتیبهٔ بیستون (DB)، ستون ۴، بندهای ۶۸ و ۶۹؛ برگردان R. G. Kent, Old Persian (1953)', year: 'حدود ۵۲۰ پ.م.', url: 'http://www.avesta.org/op/op.htm', kind: 'inscription', read: true },
  { id: 'herodotus', author: 'هرودوت', title: 'تاریخ، کتاب ۳، بندهای ۷۰ و ۸۳ تا ۸۴؛ برگردان G. C. Macaulay (1890)', year: 'سدهٔ پنجم پ.م.', url: 'https://www.gutenberg.org/ebooks/2707', kind: 'ancient', read: true },
  { id: 'plutarch', author: 'پلوتارک', title: 'زندگی کراسوس، بندهای ۲۱ و ۳۱ تا ۳۳؛ برگردان B. Perrin (Loeb, 1916)', year: 'حدود ۱۰۰ م.', url: `${LACUS}Plutarch/Lives/Crassus*.html`, kind: 'ancient', read: true },
  { id: 'tacitus', author: 'تاسیتوس', title: 'سالنامه‌ها، کتاب ۶، بند ۴۲؛ برگردان J. Jackson (Loeb, 1937)', year: 'حدود ۱۱۵ م.', url: `${LACUS}Tacitus/Annals/6B*.html`, kind: 'ancient', read: true },
  { id: 'ammianus', author: 'آمیانوس مارسلینوس', title: 'تاریخ، کتاب ۲۴، بند ۲.۴؛ برگردان J. C. Rolfe (Loeb, 1940)', year: 'حدود ۳۹۰ م.', url: `${LACUS}Ammian/24*.html`, kind: 'ancient', read: true },
  { id: 'ir-haft', author: 'A. Shapur Shahbazi', title: 'HAFT (seven)', year: 'Encyclopaedia Iranica XI/5, 2002', url: `${IR}haft/`, kind: 'encyclopedia', read: true },
  { id: 'ir-karin', author: 'Parvaneh Pourshariati', title: 'KĀRIN', year: 'Encyclopaedia Iranica, online edition, 2017', url: `${IR}karin/`, kind: 'encyclopedia', read: true },
  { id: 'ir-bestam', author: 'A. Shapur Shahbazi', title: 'BESṬĀM O BENDŌY', year: 'Encyclopaedia Iranica IV/2, 1989', url: `${IR}bestam-o-bendoy/`, kind: 'encyclopedia', read: true },
  { id: 'ir-bahram', author: 'A. Shapur Shahbazi', title: 'BAHRĀM VI ČŌBĪN', year: 'Encyclopaedia Iranica III/5, 1988', url: `${IR}bahram-06/`, kind: 'encyclopedia', read: true },
  { id: 'ir-spahbed', author: 'Rika Gyselen', title: 'SPĀHBED', year: 'Encyclopaedia Iranica, online edition, 2004', url: `${IR}spahbed/`, kind: 'encyclopedia', read: true },
  { id: 'ir-mehrnarseh', author: 'Touraj Daryaee', title: 'MEHR-NARSEH', year: 'Encyclopaedia Iranica, online edition', url: `${IR}mehr-narseh/`, kind: 'encyclopedia', read: true },
  { id: 'ir-gondophares', author: 'A. D. H. Bivar', title: 'GONDOPHARES', year: 'Encyclopaedia Iranica XI/2, 2002', url: `${IR}gondophares/`, kind: 'encyclopedia', read: true },
  { id: 'ir-arsacids', author: 'K. Schippmann', title: 'ARSACIDS ii. The Arsacid dynasty', year: 'Encyclopaedia Iranica II/5, 1986', url: `${IR}arsacids-ii/`, kind: 'encyclopedia', read: true },
  { id: 'ir-qadesiya', author: 'D. Gershon Lewental', title: 'QĀDESIYA, BATTLE OF', year: 'Encyclopaedia Iranica, online edition, 2014', url: `${IR}qadesiya-battle/`, kind: 'encyclopedia', read: true },
  { id: 'pourshariati', author: 'Parvaneh Pourshariati', title: 'Decline and Fall of the Sasanian Empire: The Sasanian-Parthian Confederacy and the Arab Conquest of Iran', year: 'I.B. Tauris, 2008', url: 'https://www.worldcat.org/isbn/9781845116453', kind: 'book', read: false },
  { id: 'lukonin', author: 'V. G. Lukonin', title: 'Political, Social and Administrative Institutions, Taxes and Trade', year: 'The Cambridge History of Iran 3(2), 1983, pp. 681–746', url: 'https://www.worldcat.org/isbn/9780521246934', kind: 'book', read: false },
  { id: 'gyselen-families', author: 'Rika Gyselen', title: 'The Great Families in the Sasanian Empire: Some Sigillographic Evidence', year: 'in D. Kennet & P. Luft (eds.), Current Research in Sasanian Archaeology, Art and History, BAR, 2008', url: 'https://www.worldcat.org/isbn/9781407302997', kind: 'book', read: false },
  { id: 'christensen', author: 'Arthur Christensen', title: 'L’Iran sous les Sassanides', year: '2nd ed., Copenhagen, 1944', url: 'https://www.worldcat.org/oclc/459542968', kind: 'book', read: false },
  { id: 'skz', author: 'شاپور یکم', title: 'کتیبهٔ سه‌زبانهٔ کعبهٔ زردشت (ŠKZ)؛ ویرایش Ph. Huyse, Corpus Inscriptionum Iranicarum III/1 (1999)', year: 'حدود ۲۶۲ م.', url: '/inscriptions/shapur-kaba', kind: 'inscription', read: false },
  { id: 'movses', author: 'موسی خورنی', title: 'تاریخ ارمنیان؛ برگردان R. W. Thomson (1978)', year: 'سدهٔ پنجم م. یا پس از آن', url: 'https://www.worldcat.org/isbn/9780674395718', kind: 'ancient', read: false },
  { id: 'tabari', author: 'محمد بن جریر طبری', title: 'تاریخ الرسل و الملوک؛ برگردان C. E. Bosworth, The History of al-Ṭabarī V (1999)', year: 'سدهٔ دهم م.', url: 'https://www.worldcat.org/isbn/9780791443569', kind: 'ancient', read: false },
  { id: 'dinavari', author: 'ابوحنیفه دینوری', title: 'الاخبار الطوال', year: 'سدهٔ نهم م.', url: 'https://www.worldcat.org/search?q=Dinawari+Akhbar+al-tiwal', kind: 'ancient', read: false },
  { id: 'bivar', author: 'A. D. H. Bivar', title: 'The Political History of Iran under the Arsacids', year: 'The Cambridge History of Iran 3(1), 1983, pp. 21–99', url: 'https://www.worldcat.org/isbn/9780521200929', kind: 'book', read: false },
  { id: 'avesta', author: 'اوستا', title: 'بهرام‌یشت (یشت ۱۴)، بند ۱۵؛ مهریشت (یشت ۱۰)، بند ۷۰؛ برگردان J. Darmesteter, Sacred Books of the East 23 (1883)', year: 'متن کهن', url: 'http://www.avesta.org/ka/yt14sbe.htm', kind: 'ancient', read: false },
  { id: 'wp-houses', author: 'Wikipedia contributors', title: 'Seven Great Houses of Iran; House of Suren; House of Mihran; House of Ispahbudhan; House of Varaz; House of Zik; House of Spandiyadh', year: 'English Wikipedia, read 25 December 2026', url: 'https://en.wikipedia.org/wiki/Seven_Great_Houses_of_Iran', kind: 'encyclopedia', read: true },
]

const BY_ID = new Map(houseSources.map((s) => [s.id, s]))
export const houseSource = (id: string): HouseSource | undefined => BY_ID.get(id)
