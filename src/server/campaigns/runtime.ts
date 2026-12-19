/* Server-only singleton runtime for Admin Email Campaigns Studio.
 * Kept separate from campaignsApi.ts so client bundles only see createServerFn RPC stubs. */
import { randomBytes } from 'node:crypto'
import { readConfig } from '../comments/config'
import { createMailer } from '../comments/mailer'
import { commentsDbUrl, openStore, type Store } from '../comments/storage/sqlite/client'
import { createCampaignService, type CampaignService } from './service'

let campaignPromise: Promise<CampaignService> | null = null

async function campaignSigningSecret(store: Store, envSecret: string | null | undefined): Promise<string> {
  if (envSecret && envSecret.length >= 16) return envSecret
  const row = await store.get<{ value: string }>('SELECT value FROM app_secrets WHERE name = ?', ['session_secret'])
  if (row?.value) return row.value
  const generated = randomBytes(32).toString('hex')
  await store.run('INSERT OR IGNORE INTO app_secrets (name, value) VALUES (?, ?)', ['session_secret', generated])
  const saved = await store.get<{ value: string }>('SELECT value FROM app_secrets WHERE name = ?', ['session_secret'])
  return saved?.value ?? generated
}

export function getCampaignService(env: NodeJS.ProcessEnv = process.env): Promise<CampaignService> {
  campaignPromise ??= (async () => {
    const cfg = readConfig(env)
    const store = await openStore(commentsDbUrl(env))
    const secret = await campaignSigningSecret(store, cfg.authSecret)
    const mailer = createMailer(cfg.mail)
    const svc = createCampaignService({ store, mailer, siteUrl: cfg.siteUrl, secret })
    await svc.ensureSeeded()
    return svc
  })()
  campaignPromise.catch(() => { campaignPromise = null })
  return campaignPromise
}
