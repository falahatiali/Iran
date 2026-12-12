import { createFileRoute } from '@tanstack/react-router'

/* «هر جمعه یک قسمت»: a journey as a calendar, `?s=<journey>&from=YYYY-MM-DD`. A server route only: no page, and
 * never prerendered (vite.config.ts keeps /calendar/ out), since the answer depends on its query. */
export const Route = createFileRoute('/calendar/season.ics')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { seasonResponse } = await import('../../server/season/response')
        return seasonResponse(new URL(request.url))
      },
    },
  },
})
