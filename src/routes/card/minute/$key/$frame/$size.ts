import { createFileRoute } from '@tanstack/react-router'

/* A frame of «ایران در یک دقیقه» as an image: /card/minute/<MM-DD>/<frame>/<story|wide>. A server route only,
 * never prerendered; see server/minute/cardRender.ts. */
export const Route = createFileRoute('/card/minute/$key/$frame/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { minuteCardResponse } = await import('../../../../../server/minute/cardRender')
        return minuteCardResponse(params)
      },
    },
  },
})
