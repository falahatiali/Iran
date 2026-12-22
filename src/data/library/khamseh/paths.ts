/** URLs for Nezami Ganjavi's Khamseh, kept separate from prose so the hall and sitemap import them cheaply. */
export const KHAMSEH_PATH = '/library/khamseh'
export const KHAMSEH_BOOKS_COUNT = 6
export const KHAMSEH_BOOK_SECTION_COUNTS = [60, 121, 46, 38, 63, 50] as const
export const KHAMSEH_SECTIONS_COUNT = 378

export const khamsehSectionPath = (g: number, n: number) => `${KHAMSEH_PATH}/ganj/${g}/section/${n}`

export function isValidKhamsehRef(g: number, n: number): boolean {
  if (!Number.isInteger(g) || g < 1 || g > KHAMSEH_BOOKS_COUNT) return false
  const maxN = KHAMSEH_BOOK_SECTION_COUNTS[g - 1]
  return Number.isInteger(n) && n >= 1 && n <= maxN
}

export function khamsehSectionPaths(): string[] {
  const out: string[] = []
  KHAMSEH_BOOK_SECTION_COUNTS.forEach((count, idx) => {
    const g = idx + 1
    for (let n = 1; n <= count; n++) out.push(khamsehSectionPath(g, n))
  })
  return out
}

export function khamsehSitemapPaths(): string[] {
  return [KHAMSEH_PATH, ...khamsehSectionPaths()]
}
