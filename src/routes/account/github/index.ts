import { createFileRoute } from '@tanstack/react-router'

/* Start of «ورود با گیت‌هاب»: remembers a one-time state in a short-lived HttpOnly cookie and sends the browser to GitHub. */
export const Route = createFileRoute('/account/github/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { startGitHub } = await import('../../../server/github/routes')
        return startGitHub(request)
      },
    },
  },
})
