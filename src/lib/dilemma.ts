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

const TAIL = 'انتخاب کن، بعد ببین منبع‌ها چه می‌گویند و کجا ساکت‌اند.'
const SHORT_TAIL = 'انتخاب کن و ببین منبع‌ها چه می‌گویند.'

/** The meta description of a dilemma: whole sentences of its setting, then the invitation, within 120–155 characters. */
export function dilemmaDescription(setting: string): string {
  const parts = (setting.match(/[^.!؟?]+[.!؟?]/g) ?? [setting]).map((s) => s.trim())
  for (let k = parts.length; k >= 1; k--) {
    for (const tail of [TAIL, SHORT_TAIL, '']) {
      const text = `${parts.slice(0, k).join(' ')} ${tail}`.trim()
      if (text.length >= 120 && text.length <= 155) return text
    }
  }
  return `${parts[0]} ${SHORT_TAIL}`
}
