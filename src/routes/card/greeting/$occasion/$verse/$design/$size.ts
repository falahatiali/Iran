import { createFileRoute } from '@tanstack/react-router'

/* A greeting card as an image: /card/greeting/<yalda|nowruz>/<verse>/<design>/<story|post|square|wide>, with the
 * greeting line (?g=), the year (?y=) and the two optional names (?to=, ?n=). A server route only, never
 * prerendered (vite.config.ts); see server/greeting/cardRender.ts. */
export const Route = createFileRoute('/card/greeting/$occasion/$verse/$design/$size')({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { greetingCardResponse } = await import('../../../../../../server/greeting/cardRender')
        return greetingCardResponse(params, new URL(request.url))
      },
    },
  },
})
