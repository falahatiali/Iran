import { createFileRoute } from '@tanstack/react-router'

/* The card of a duel: /card/duel/<code>/<story|post|square|wide>. A server route only, never prerendered; see
 * server/duel/cardRender.ts. */
export const Route = createFileRoute('/card/duel/$code/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { duelCardResponse } = await import('../../../../server/duel/cardRender')
        return duelCardResponse(params)
      },
    },
  },
})
