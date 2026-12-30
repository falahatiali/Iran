import { createFileRoute } from '@tanstack/react-router'

/* The correction card of a checked sentence: /card/rasti/<id>/<story|post|square|wide>. A server route only, never
 * prerendered; see server/rasti/cardRender.ts. */
export const Route = createFileRoute('/card/rasti/$id/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { rastiCardResponse } = await import('../../../../server/rasti/cardRender')
        return rastiCardResponse(params)
      },
    },
  },
})
