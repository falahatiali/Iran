import { createFileRoute } from '@tanstack/react-router'

/* Where Google sends the reader back. Checks the one-time state, trades the code, signs the reader in. */
export const Route = createFileRoute('/account/google/callback')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { finishGoogle } = await import('../../../server/google/routes')
        return finishGoogle(request)
      },
    },
  },
})
