import { createFileRoute } from '@tanstack/react-router'

/* The card of a life line: /card/life/<1365|1986g>/<story|post|square|wide>. A server route only, never
 * prerendered; see server/life/cardRender.ts. */
export const Route = createFileRoute('/card/life/$year/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { lifeCardResponse } = await import('../../../../server/life/cardRender')
        return lifeCardResponse(params)
      },
    },
  },
})
