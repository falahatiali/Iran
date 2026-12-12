/* «پیشنهاد اصلاح»: what a reader may send, and how it is cleaned. Pure: the browser checks with it before sending,
 * the server checks again with it before storing. */

export const KINDS = {
  correction: 'اصلاح یک خطا',
  addition: 'افزودن اطلاعات',
  source: 'منبع تازه',
} as const
export type Kind = keyof typeof KINDS
export const KIND_IDS = Object.keys(KINDS) as Kind[]

export const LIMITS = {
  proposalMin: 20, proposalMax: 2000, quoteMax: 400, sourceMax: 300, pageMax: 150, adminNoteMax: 500,
  /** proposals waiting for an admin, at most, per reader */
  pending: 3,
  /** proposals per reader in any 24 hours */
  perDay: 5,
} as const

/** the grades of «نشان بیهقی» by proposals an admin accepted */
export const BEYHAQI_STEPS = [1, 5, 20] as const

export interface ProposalInput { page: string; kind: Kind; quote: string; proposal: string; source: string }

export type ProposalIssue = 'invalid_input' | 'too_short' | 'too_long'

/** Text as stored: no control characters, lines trimmed, at most one empty line in a row. */
export function tidy(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  return raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    .replace(/\r\n?/g, '\n')
    .split('\n').map((l) => l.trim()).join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** A page of this site: «/dynasty/elam». Not a link elsewhere, and not a query or a fragment. */
export function cleanPage(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  let p = raw.trim()
  try { p = decodeURI(p) } catch { return null }
  if (p.length < 2 || p.length > LIMITS.pageMax) return null
  if (!/^\/[\p{L}\p{N}\-_./]*$/u.test(p) || p.includes('//') || p.includes('..')) return null
  if (/^\/(admin|account|api|_serverFn)(\/|$)/.test(p)) return null
  return p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p
}

/** Checks and cleans what the form sent. Returns the cleaned proposal, or the first thing wrong with it. */
export function cleanProposal(raw: Record<string, unknown>): { ok: true; value: ProposalInput } | { ok: false; error: ProposalIssue } {
  const page = cleanPage(raw.page)
  const kind = KIND_IDS.find((k) => k === raw.kind)
  if (!page || !kind) return { ok: false, error: 'invalid_input' }
  const quote = tidy(raw.quote)
  const proposal = tidy(raw.proposal)
  const source = tidy(raw.source)
  if (proposal.length < LIMITS.proposalMin) return { ok: false, error: 'too_short' }
  if (proposal.length > LIMITS.proposalMax || quote.length > LIMITS.quoteMax || source.length > LIMITS.sourceMax) return { ok: false, error: 'too_long' }
  return { ok: true, value: { page, kind, quote, proposal, source } }
}

/** The grade of «نشان بیهقی» for this many accepted proposals: 0 (none), 1, 2 or 3. */
export function beyhaqiGrade(accepted: number): 0 | 1 | 2 | 3 {
  return accepted >= BEYHAQI_STEPS[2] ? 3 : accepted >= BEYHAQI_STEPS[1] ? 2 : accepted >= BEYHAQI_STEPS[0] ? 1 : 0
}

/** Accepted proposals needed for the grade after this count; null at the top. */
export function beyhaqiNext(accepted: number): number | null {
  return BEYHAQI_STEPS.find((n) => accepted < n) ?? null
}
