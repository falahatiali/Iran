/** Meta descriptions for the poetry library's per-poem pages. Each builder tries whole sentences from the richest to
 * the plainest and keeps the first that a search result shows uncut, so a long incipit or title is left out rather than cut. */
import { faNum } from '../verseReader'
import { metaDescriptionProblem } from './meta'

const READER = 'با حالت کتاب‌خوان فوکوس بیت‌به‌بیت'

export function fitMetaDescription(candidates: readonly string[]): string {
  const fit = candidates.find((c) => metaDescriptionProblem(c) === null)
  if (fit === undefined) throw new Error(`no meta description fits: ${candidates[0]}`)
  return fit
}

export function shamsGhazalDescription(n: number, first: string): string {
  const N = faNum(n)
  return fitMetaDescription([
    `متن کامل غزل شمارهٔ ${N} دیوان شمس مولانا («${first}») ${READER}، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
    `غزل شمارهٔ ${N} دیوان شمس مولانا («${first}») با متن کامل، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
    `غزل «${first}» از دیوان شمس مولانا (شمارهٔ ${N}) با متن کامل و معنی هر بیت.`,
    `متن کامل غزل شمارهٔ ${N} دیوان شمس، سرودهٔ مولانا جلال‌الدین محمد بلخی، ${READER}، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
  ])
}

export function saadiGhazalDescription(n: number, first: string): string {
  const N = faNum(n)
  return fitMetaDescription([
    `متن کامل غزل شمارهٔ ${N} سعدی شیرازی («${first}») ${READER}، معنی هر بیت، واژه‌نامه و وزن عروضی.`,
    `غزل شمارهٔ ${N} سعدی شیرازی («${first}») با متن کامل، معنی هر بیت، واژه‌نامه و وزن عروضی.`,
    `غزل «${first}» از سعدی (شمارهٔ ${N}) با متن کامل، معنی هر بیت و وزن عروضی.`,
    `متن کامل غزل شمارهٔ ${N} از غزلیات سعدی شیرازی، ${READER}، معنی هر بیت، واژه‌نامه و وزن عروضی.`,
  ])
}

export function masnaviSectionDescription(d: number, n: number, title: string): string {
  const D = faNum(d)
  const N = faNum(n)
  return fitMetaDescription([
    `متن کامل ${title} از دفتر ${D} مثنوی معنوی مولانا ${READER}، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
    `متن کامل ${title} از دفتر ${D} مثنوی معنوی مولانا جلال‌الدین محمد بلخی ${READER}، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
    `${title} از دفتر ${D} مثنوی معنوی مولانا، با متن کامل، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
    `${title} (دفتر ${D} مثنوی معنوی) با متن کامل و معنی هر بیت.`,
    `متن کامل بخش ${N} از دفتر ${D} مثنوی معنوی مولانا جلال‌الدین محمد بلخی ${READER}، معنی هر بیت و واژه‌نامهٔ عرفانی.`,
  ])
}

export function khamsehSectionDescription(g: number, bookTitle: string, n: number, title: string): string {
  const N = faNum(n)
  const G = faNum(g)
  return fitMetaDescription([
    `متن کامل ${title} از ${bookTitle} (خمسهٔ نظامی گنجوی) ${READER}، معنی هر بیت و واژه‌نامه.`,
    `${title} از ${bookTitle}، خمسهٔ نظامی گنجوی، با متن کامل، معنی هر بیت و واژه‌نامهٔ ادب پارسی.`,
    `${title} (${bookTitle} · خمسهٔ نظامی) با متن کامل و معنی هر بیت.`,
    `متن کامل بخش ${N} از ${bookTitle} (گنج ${G} خمسهٔ نظامی گنجوی) ${READER}، معنی هر بیت و واژه‌نامه.`,
  ])
}
