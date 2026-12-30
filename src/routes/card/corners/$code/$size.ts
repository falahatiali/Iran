import { createFileRoute } from '@tanstack/react-router'

/* A reader's four corners as an image: /card/corners/<code>/<story|post|square|wide>.
 * A server route only, never prerendered; see server/corners/cardRender.ts. */
export const Route = createFileRoute('/card/corners/$code/$size')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { cornersCardResponse } = await import('../../../../server/corners/cardRender')
        return cornersCardResponse(params)
      },
    },
  },
})
