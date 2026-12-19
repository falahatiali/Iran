/* Lightweight background scheduler for enabled email campaigns.
 * Checks due campaigns every 10 minutes; never overlaps, never blocks startup, and stays off in tests or when mail is disabled. */
import { readConfig } from '../comments/config'
import { createLogger } from '../log'
import { repeat } from '../retention/scheduler'
import { getCampaignService } from './runtime'

const log = createLogger('campaigns')

export const CAMPAIGN_TICK_MS = 10 * 60_000
const FIRST_CHECK_MS = 60_000

export async function startCampaignScheduler(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV === 'test' || env.CAMPAIGN_SCHEDULER === 'off' || env.E2E === '1') return null
  const cfg = readConfig(env)
  if (cfg.mail.transport === 'disabled') return null

  const svc = await getCampaignService(env)
  return repeat(
    async () => {
      const runs = await svc.runDueCampaigns()
      for (const run of runs) {
        log.info('scheduled campaign run finished', {
          campaignId: run.campaignId,
          sent: run.sentCount,
          skipped: run.skippedCount,
          failed: run.failedCount,
        })
      }
    },
    CAMPAIGN_TICK_MS,
    FIRST_CHECK_MS,
    (e) => log.error('scheduled campaign tick failed', e),
  )
}
