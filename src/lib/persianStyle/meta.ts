/** Meta descriptions: a whole sentence (or two) that a search result can show uncut. */
export const META_MIN = 120
export const META_MAX = 155

export function metaDescriptionProblem(description: string): string | null {
  const d = description.trim()
  if (/(…|\.\.\.)$/.test(d)) return 'ends with an ellipsis: write a complete sentence'
  if (d.length < META_MIN) return `too short (${d.length} < ${META_MIN})`
  if (d.length > META_MAX) return `too long (${d.length} > ${META_MAX})`
  return null
}
