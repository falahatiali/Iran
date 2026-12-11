import { createFileRoute } from '@tanstack/react-router'

/* For an uptime monitor: 200 `{"ok":true}` while the server and its databases answer, 503 otherwise. A server route
 * only: no page, linked from nowhere, never prerendered. See server/health.ts. */
export const Route = createFileRoute('/healthz')({
  server: {
    handlers: {
      GET: async () => {
        const { siteHealth } = await import('../server/health')
        return siteHealth()
      },
    },
  },
})
