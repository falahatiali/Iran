import { createFileRoute } from '@tanstack/react-router'

/* Share card for a finished or live Moshaereh match: /card/moshaereh/<code>/<story|post|square|wide>. */
export const Route = createFileRoute('/card/moshaereh/$code/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { moshaerehCardResponse } = await import('../../../../server/moshaereh/cardRender')
        return moshaerehCardResponse(params)
      },
    },
  },
})
