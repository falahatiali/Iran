/* Starts, with the server, the daily backup of the readers' databases (src/server/db/backupScheduler.ts) and the
 * error alerts to the admins (src/server/alerts.ts). Each is off unless its own conditions hold, and neither can
 * take the site down: a failure to start is logged and nothing else. */
import { definePlugin } from 'nitro'
import { startBackupScheduler } from '../../src/server/db/backupScheduler'
import { startErrorAlerts } from '../../src/server/alerts'
import { createLogger } from '../../src/server/log'

export default definePlugin(() => {
  const log = createLogger('ops')
  try { startErrorAlerts() } catch (e) { log.warn('error alerts did not start', { error: e instanceof Error ? e.message : String(e) }) }
  try { startBackupScheduler() } catch (e) { log.error('backup did not start', e) }
})
