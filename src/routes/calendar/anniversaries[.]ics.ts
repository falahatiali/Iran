import { createFileRoute } from '@tanstack/react-router'

/* «افزودن به تقویم»: the anniversary calendar (RFC 5545), for every followed list in `?f=` or, with none, the whole
 * calendar. A server route only: no page, and never prerendered (vite.config.ts), since the answer depends on `f`. */
export const Route = createFileRoute('/calendar/anniversaries.ics')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { feedResponse } = await import('../../server/following/feedResponse')
        return feedResponse(new URL(request.url))
      },
    },
  },
})
