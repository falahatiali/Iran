import { createFileRoute } from '@tanstack/react-router'

/* A reader's map of Iran as an image: /card/seen/<code>/<story|post|square|wide>, with an optional name (?n=).
 * A server route only, never prerendered; see server/seen/cardRender.ts. */
export const Route = createFileRoute('/card/seen/$code/$size')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { seenCardResponse } = await import('../../../../server/seen/cardRender')
        return seenCardResponse(params, new URL(request.url))
      },
    },
  },
})
