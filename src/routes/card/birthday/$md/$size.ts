import { createFileRoute } from '@tanstack/react-router'

/* A birthday share card as an image: <MM-DD>/story (1080×1920), /post (1080×1350) or /x (1200×675), with an optional
 * name in ?n=. A server route only, never prerendered (vite.config.ts); see server/birthday/cardRender.ts. */
export const Route = createFileRoute('/card/birthday/$md/$size')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { dayCardResponse } = await import('../../../../server/birthday/cardRender')
        return dayCardResponse(params.md, params.size, new URL(request.url))
      },
    },
  },
})
