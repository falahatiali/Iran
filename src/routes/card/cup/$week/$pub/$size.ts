import { createFileRoute } from '@tanstack/react-router'

/* The card of a play in the Friday cup: /card/cup/<friday>/<pub>/<story|post|square|wide>. A server route only,
 * never prerendered; see server/cup/cardRender.ts. */
export const Route = createFileRoute('/card/cup/$week/$pub/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { cupCardResponse } = await import('../../../../../server/cup/cardRender')
        return cupCardResponse(params)
      },
    },
  },
})
