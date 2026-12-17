import { createFileRoute } from '@tanstack/react-router'

/* The result card of «تو کدام چهرهٔ تاریخی؟»: /card/whoami/<code>/<story|post|square|wide>, with an optional name
 * (?n=). A server route only, never prerendered; see server/whoami/cardRender.ts. */
export const Route = createFileRoute('/card/whoami/$code/$size')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { whoamiCardResponse } = await import('../../../../server/whoami/cardRender')
        return whoamiCardResponse(params, new URL(request.url))
      },
    },
  },
})
