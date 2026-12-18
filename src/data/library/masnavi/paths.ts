/** URLs for Rumi's Masnavi-ye Ma'navi, kept separate from prose so the hall and sitemap import them cheaply. */
export const MASNAVI_PATH = '/library/masnavi'
export const MASNAVI_DAFTARS_COUNT = 6
export const MASNAVI_DAFTAR_SECTION_COUNTS = [172, 115, 228, 139, 178, 140] as const
export const MASNAVI_SECTIONS_COUNT = 972

export const masnaviSectionPath = (d: number, n: number) => `${MASNAVI_PATH}/daftar/${d}/section/${n}`

export function isValidMasnaviRef(d: number, n: number): boolean {
  if (!Number.isInteger(d) || d < 1 || d > MASNAVI_DAFTARS_COUNT) return false
  const maxN = MASNAVI_DAFTAR_SECTION_COUNTS[d - 1]
  return Number.isInteger(n) && n >= 1 && n <= maxN
}

export function masnaviSectionPaths(): string[] {
  const out: string[] = []
  MASNAVI_DAFTAR_SECTION_COUNTS.forEach((count, idx) => {
    const d = idx + 1
    for (let n = 1; n <= count; n++) out.push(masnaviSectionPath(d, n))
  })
  return out
}

export function masnaviSitemapPaths(): string[] {
  return [MASNAVI_PATH, ...masnaviSectionPaths()]
}
