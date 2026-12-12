/* What a reader gets when a request fails outside the app's own error pages (a malformed URL, a thrown handler):
 * the right status and a fixed, short text. The error's own message, which can name files, queries or addresses,
 * goes to the server log only. */
import { createLogger, type Logger } from './log'

const TEXT: Record<number, string> = {
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed',
  408: 'Request Timeout', 413: 'Payload Too Large', 429: 'Too Many Requests', 503: 'Service Unavailable',
}

interface HttpErrorLike { name?: unknown; status?: unknown; unhandled?: unknown }

/** the status an error asks for; anything that is not a deliberate HTTP error is a 500 */
export function errorStatus(error: unknown): number {
  const e = (error ?? {}) as HttpErrorLike
  const deliberate = e.name === 'HTTPError' && e.unhandled !== true && typeof e.status === 'number' && Number.isInteger(e.status)
  return deliberate && (e.status as number) >= 400 && (e.status as number) <= 599 ? (e.status as number) : 500
}

export const publicErrorText = (status: number): string => TEXT[status] ?? (status >= 500 ? 'Server Error' : 'Request Error')

const pathOnly = (url: string): string => { const q = url.search(/[?#]/); return (q < 0 ? url : url.slice(0, q)).slice(0, 300) }

export function errorResponse(error: unknown, request: { method?: string; url?: string }, log: Logger = defaultLog): Response {
  const status = errorStatus(error)
  // the query string is left out: it can carry a sign-in or unsubscribe token
  if (status >= 500) log.error('request failed', error, { status, method: request.method ?? '', path: pathOnly(request.url ?? '') })
  return new Response(publicErrorText(status), {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}

const defaultLog = createLogger('http')
