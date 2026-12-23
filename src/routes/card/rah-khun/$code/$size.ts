import { createFileRoute } from '@tanstack/react-router'

/* The card of a «راه خون» result: /card/rah-khun/<from.to.steps>/<story|post|square|wide>. A server route only,
 * never prerendered; see server/rahKhun/cardRender.ts. */
export const Route = createFileRoute('/card/rah-khun/$code/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { rahCardResponse } = await import('../../../../server/rahKhun/cardRender')
        return rahCardResponse(params)
      },
    },
  },
})
