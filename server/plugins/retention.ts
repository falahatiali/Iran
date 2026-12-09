/* Starts the reminder sender with the server (src/server/retention/scheduler.ts). Does nothing unless
 * RETENTION_NOTIFICATIONS=on; a failure to start is logged and never takes the site down. */
import { definePlugin } from 'nitro'
import { startRetentionScheduler } from '../../src/server/retention/scheduler'

export default definePlugin(() => {
  startRetentionScheduler().catch((e) => console.error('[retention] sender did not start:', e instanceof Error ? e.message : e))
})
