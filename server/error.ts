import type { H3Event } from 'h3'
import { errorResponse } from '../src/server/errorResponse'

/* Nitro's error handler. The response is built in src/server/errorResponse.ts (status kept, fixed text, details to
 * the log only). */
export default (error: unknown, event: H3Event) => {
  const url = event.url ? `${event.url.pathname}${event.url.search}` : event.req?.url ?? ''
  return errorResponse(error, { method: event.req?.method, url })
}
