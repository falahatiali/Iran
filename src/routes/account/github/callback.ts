import { createFileRoute } from '@tanstack/react-router'

/* Where GitHub sends the reader back. Checks the one-time state, trades the code, signs in or links. */
export const Route = createFileRoute('/account/github/callback')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { finishGitHub } = await import('../../../server/github/routes')
        return finishGitHub(request)
      },
    },
  },
})
