import { createFileRoute } from '@tanstack/react-router'

/* The card of a day of «کجای ایران؟»: /card/where/<yyyy-mm-dd>/<squares|new>/<story|post|square|wide>. A server
 * route only, never prerendered; see server/where/cardRender.ts. */
export const Route = createFileRoute('/card/where/$day/$code/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { whereCardResponse } = await import('../../../../../server/where/cardRender')
        return whereCardResponse(params)
      },
    },
  },
})
