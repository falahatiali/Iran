import { createFileRoute } from '@tanstack/react-router'

/* The podcast feed of the recorded stories. Answers 404 until one exists, so a directory never sees an empty feed. */
export const Route = createFileRoute('/nuqal/feed.xml')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { nuqalFeed } = await import('../../lib/nuqal/feed')
        const xml = nuqalFeed(new URL(request.url).origin)
        return xml
          ? new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } })
          : new Response('Not found', { status: 404 })
      },
    },
  },
})
