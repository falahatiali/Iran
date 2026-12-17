import { createFileRoute } from '@tanstack/react-router'

/* A year's report as an image: /card/year/<numbers>/<story|post|square|wide>, with an optional name (?n=).
 * A server route only, never prerendered; see server/yearReport/cardRender.ts. */
export const Route = createFileRoute('/card/year/$code/$size')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { yearCardResponse } = await import('../../../../server/yearReport/cardRender')
        return yearCardResponse(params, new URL(request.url))
      },
    },
  },
})
