import { createFileRoute } from '@tanstack/react-router'

/* Start of «ورود با گوگل»: remembers a one-time state in a short-lived HttpOnly cookie and sends the browser to Google.
 * A server route only: no page, never prerendered, never cached. */
export const Route = createFileRoute('/account/google/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { startGoogle } = await import('../../../server/google/routes')
        return startGoogle(request)
      },
    },
  },
})
