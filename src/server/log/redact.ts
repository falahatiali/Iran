/* Keeps readers' data and the server's secrets out of the log: e-mail addresses, IP addresses, long tokens, and
 * the value of any field whose name says it is a secret. */

const SECRET_KEY = /pass(word)?|secret|token|cookie|authorization|api[-_]?key|^(code|otp|pin)$|hash$|session/i
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
const IPV4 = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g
const IPV6 = /\b(?:[A-F0-9]{1,4}:){3,7}[A-F0-9]{1,4}\b/gi
/** a bearer header, or 32+ characters of base64url / hex in one run: a session id, a link token, an API key */
const BEARER = /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]+/g
const LONG_TOKEN = /\b[A-Za-z0-9_-]{32,}\b/g
const MAX_TEXT = 2000
const MAX_DEPTH = 4

export const REDACTED = '[redacted]'

export function redactText(text: string): string {
  const cut = text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text
  return cut
    .replace(BEARER, `$1 ${REDACTED}`)
    .replace(EMAIL, '[email]')
    .replace(IPV4, '[ip]')
    .replace(IPV6, '[ip]')
    .replace(LONG_TOKEN, '[token]')
}

export function redact(value: unknown, depth = 0): unknown {
  if (typeof value === 'string') return redactText(value)
  if (value == null || typeof value === 'number' || typeof value === 'boolean') return value
  if (typeof value === 'bigint') return value.toString()
  if (value instanceof Date) return value.toISOString()
  if (value instanceof Error) return redactText(value.message)
  if (depth >= MAX_DEPTH) return '[…]'
  if (Array.isArray(value)) return value.slice(0, 50).map((v) => redact(v, depth + 1))
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = SECRET_KEY.test(k) ? REDACTED : redact(v, depth + 1)
    return out
  }
  return undefined
}
