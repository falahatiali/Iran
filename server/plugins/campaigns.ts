/* Starts the email campaign scheduler with the Nitro server (src/server/campaigns/scheduler.ts).
 * All default campaigns are disabled until an admin enables them; a failure never takes the site down. */
import { definePlugin } from 'nitro'
import { startCampaignScheduler } from '../../src/server/campaigns/scheduler'
import { createLogger } from '../../src/server/log'

export default definePlugin(() => {
  startCampaignScheduler().catch((e) => createLogger('campaigns').error('campaign scheduler did not start', e))
})
