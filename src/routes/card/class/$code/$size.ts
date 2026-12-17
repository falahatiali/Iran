import { createFileRoute } from '@tanstack/react-router'

/* The invitation card of a class: /card/class/<code>/<story|post|square|wide>. A server route only, never
 * prerendered; see server/class/cardRender.ts. */
export const Route = createFileRoute('/card/class/$code/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { classCardResponse } = await import('../../../../server/class/cardRender')
        return classCardResponse(params)
      },
    },
  },
})
