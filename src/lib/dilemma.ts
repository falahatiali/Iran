/** The roads a reader chose, kept in their own browser only. */
export const DILEMMA_KEY = 'iiraan-dilemma'

export interface DilemmaState { v: 1; picks: Record<string, string> }

export function parseDilemma(raw: string | null): DilemmaState {
  const empty: DilemmaState = { v: 1, picks: {} }
  if (!raw) return empty
  try {
    const j = JSON.parse(raw) as { v?: unknown; picks?: Record<string, unknown> }
    if (j.v !== 1 || !j.picks || typeof j.picks !== 'object') return empty
    const picks: Record<string, string> = {}
    for (const [slug, id] of Object.entries(j.picks).slice(0, 200)) if (typeof id === 'string' && id.length < 40) picks[slug] = id
    return { v: 1, picks }
  } catch { return empty }
}
