/** URLs for Rumi's Divan-e Shams, kept separate from prose so the hall and sitemap import them cheaply. */
export const SHAMS_PATH = '/library/shams'
export const SHAMS_COUNT = 3230
export const shamsGhazalPath = (n: number) => `${SHAMS_PATH}/ghazal/${n}`
export const shamsGhazalPaths = () => Array.from({ length: SHAMS_COUNT }, (_, i) => shamsGhazalPath(i + 1))

export function shamsSitemapPaths(): string[] {
  return [SHAMS_PATH, ...shamsGhazalPaths()]
}
