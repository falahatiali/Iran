/* Starts the reminder sender with the server (src/server/retention/scheduler.ts). Does nothing unless
 * RETENTION_NOTIFICATIONS=on; a failure to start is logged and never takes the site down. */
import { definePlugin } from 'nitro'
import { startRetentionScheduler } from '../../src/server/retention/scheduler'
import { createLogger } from '../../src/server/log'

export default definePlugin(() => {
  startRetentionScheduler().catch((e) => createLogger('retention').error('sender did not start', e))
})
