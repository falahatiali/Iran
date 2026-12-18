import { createFileRoute } from '@tanstack/react-router'

/* Where the Telegram Login Widget sends the reader back. Checks the HMAC-SHA-256 signature and signs in or links. */
export const Route = createFileRoute('/account/telegram/callback')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { finishTelegram } = await import('../../../server/telegram/routes')
        return finishTelegram(request)
      },
      POST: async ({ request }) => {
        const { finishTelegram } = await import('../../../server/telegram/routes')
        return finishTelegram(request)
      },
    },
  },
})
