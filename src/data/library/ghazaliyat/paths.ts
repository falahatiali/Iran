/** URLs for Saadi's Ghazaliyat, kept separate from prose so the hall and sitemap import them cheaply. */
export const GHAZALIYAT_PATH = '/library/ghazaliyat'
export const GHAZALIYAT_COUNT = 637
export const saadiGhazalPath = (n: number) => `${GHAZALIYAT_PATH}/ghazal/${n}`
export const saadiGhazalPaths = () => Array.from({ length: GHAZALIYAT_COUNT }, (_, i) => saadiGhazalPath(i + 1))

export function ghazaliyatSitemapPaths(): string[] {
  return [GHAZALIYAT_PATH, ...saadiGhazalPaths()]
}
