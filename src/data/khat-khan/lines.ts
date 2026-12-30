/* The lines of «خط‌خوان»: one written line (a hemistich) each, cut from a public-domain manuscript leaf. A line is
 * included only if the image was looked at word by word and the words are the ones of the verse it points to
 * (docs/khat-khan.md). The answer key is never stored here: it is read from the site's own Divan of Hafez
 * (ghazal, bayt, hemistich), and a test checks that it is there. `level`: 1 short and clear, 2 longer, 3 longest. */
export interface Leaf {
  title: string; library: string; shelfmark: string; date: string; script: string
  licence: string; licenceUrl: string; source: string; sourceUrl: string; scanUrl: string
}
export const LEAF: Leaf = {
  title: 'برگی با یک غزل کامل حافظ و دو شعر ناقص',
  library: 'کتابخانه‌های دانشگاه کلمبیا، بخش کتاب‌ها و دست‌نوشته‌های کمیاب',
  shelfmark: 'MS Or 404 (جعبهٔ خاکستری)',
  date: 'بی‌تاریخ؛ به گفتهٔ فهرست‌نویس احتمالاً سدهٔ هجدهم میلادی',
  script: 'نستعلیق',
  licence: 'مالکیت عمومی (PD-old-100 در ویکی‌انبار)',
  licenceUrl: 'https://commons.wikimedia.org/wiki/File:Leaf_with_ghazal_of_%E1%B8%A4%C4%81fi%E1%BA%93_(IA_ldpd_14642709_000).pdf',
  source: 'کتابخانهٔ دیجیتال کلمبیا از راه آرشیو اینترنتی',
  sourceUrl: 'https://archive.org/details/ldpd_14642709_000',
  scanUrl: 'http://clio.columbia.edu/catalog/14642709',
}

export interface Line {
  id: string
  /** where the verse is in the site's Divan of Hafez: ghazal number, bayt (from 1), hemistich (0 first, 1 second) */
  ghazal: number; bayt: number; mesra: 0 | 1
  /** [x, y, width, height] on page 1 of the leaf's scan (scripts/khat-khan-crops.ts) */
  box: readonly [number, number, number, number]
  level: 1 | 2 | 3
}
export const LINES: readonly Line[] = [
  { id: 't2l', ghazal: 130, bayt: 10, mesra: 1, box: [2259, 2352, 847, 254], level: 1 },
  { id: 't2r', ghazal: 130, bayt: 10, mesra: 0, box: [3150, 2352, 913, 254], level: 1 },
  { id: 'c1r', ghazal: 194, bayt: 1, mesra: 0, box: [3089, 3059, 840, 277], level: 2 },
  { id: 'c3l', ghazal: 194, bayt: 3, mesra: 1, box: [2229, 3537, 792, 305], level: 2 },
  { id: 't1l', ghazal: 130, bayt: 5, mesra: 1, box: [2259, 2113, 847, 262], level: 2 },
  { id: 't3l', ghazal: 130, bayt: 9, mesra: 1, box: [2259, 2582, 847, 254], level: 2 },
  { id: 'c2l', ghazal: 194, bayt: 2, mesra: 1, box: [2229, 3288, 792, 305], level: 2 },
  { id: 'c2r', ghazal: 194, bayt: 2, mesra: 0, box: [3089, 3288, 840, 305], level: 2 },
  { id: 'c5r', ghazal: 194, bayt: 4, mesra: 0, box: [3089, 4033, 840, 286], level: 2 },
  { id: 'c6r', ghazal: 194, bayt: 6, mesra: 0, box: [3089, 4263, 840, 305], level: 2 },
  { id: 'b1r', ghazal: 225, bayt: 1, mesra: 0, box: [3094, 5290, 1059, 260], level: 3 },
  { id: 'c3r', ghazal: 194, bayt: 3, mesra: 0, box: [3089, 3537, 840, 305], level: 3 },
  { id: 'c4l', ghazal: 194, bayt: 5, mesra: 1, box: [2229, 3785, 792, 305], level: 3 },
  { id: 'c6l', ghazal: 194, bayt: 6, mesra: 1, box: [2229, 4263, 792, 305], level: 3 },
  { id: 'c7r', ghazal: 194, bayt: 7, mesra: 0, box: [3089, 4511, 840, 305], level: 3 },
]

/** the answer: the hemistich of the verse in the site's own Divan, as the corpus writes it */
export const verseOf = (g: { bayts: readonly { l: readonly [string, string] }[] }, l: Pick<Line, 'bayt' | 'mesra'>): string | undefined => g.bayts[l.bayt - 1]?.l[l.mesra]
export const GHAZALS_USED: readonly number[] = [...new Set(LINES.map((l) => l.ghazal))]
export const imageOf = (id: string) => `/media/khat-khan/${id}.webp`
