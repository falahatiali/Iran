/* HTTP edge for Admin Email Campaigns Studio (/admin/campaigns) and public one-click unsubscribe (/unsubscribe/campaign). */
import { createServerFn } from '@tanstack/react-start'
import type {
  AdminCampaignsDashboard,
  CampaignPreview,
  CampaignRun,
  CampaignUpdateInput,
  EmailCampaign,
} from '../lib/campaigns'
import { needPermission } from './accounts/staff'
import { getCampaignService } from './campaigns/runtime'
import { checkCsrf, current, guard, obj } from './http'

export const adminCampaignsDashboard = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s): Promise<AdminCampaignsDashboard> => {
    needPermission(await current(s), 'users.manage')
    return (await getCampaignService()).dashboard()
  }))

export const adminSaveCampaign = createServerFn({ method: 'POST' })
  .validator((d: CampaignUpdateInput) => obj<CampaignUpdateInput>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ campaign: EmailCampaign }> => {
    checkCsrf()
    needPermission(await current(s), 'users.manage')
    const campaign = await (await getCampaignService()).saveCampaign(data)
    return { campaign }
  }))

export const adminPreviewCampaign = createServerFn({ method: 'POST' })
  .validator((d: { campaign: EmailCampaign }) => obj<{ campaign: EmailCampaign }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ preview: CampaignPreview }> => {
    const u = await current(s)
    needPermission(u, 'users.manage')
    const svc = await getCampaignService()
    const preview = svc.preview(data.campaign, { name: u?.displayName ?? 'علی' })
    return { preview }
  }))

export const adminSendTestCampaign = createServerFn({ method: 'POST' })
  .validator((d: { campaignId: number; toEmail?: string }) => obj<{ campaignId: number; toEmail?: string }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ to: string; subject: string }> => {
    checkCsrf()
    const u = await current(s)
    needPermission(u, 'users.manage')
    const target = (data.toEmail ?? '').trim() || u?.email || ''
    return (await getCampaignService()).sendTest(Number(data.campaignId), target, u?.displayName)
  }))

export const adminRunCampaignNow = createServerFn({ method: 'POST' })
  .validator((d: { campaignId: number }) => obj<{ campaignId: number }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<{ run: CampaignRun }> => {
    checkCsrf()
    needPermission(await current(s), 'users.manage')
    const run = await (await getCampaignService()).runCampaign(Number(data.campaignId), 'manual')
    return { run }
  }))

export const unsubscribeCampaignPublic = createServerFn({ method: 'POST' })
  .validator((d: { token: string }) => obj<{ token: string }>(d))
  .handler(async ({ data }) => guard(async (): Promise<{ unsubscribed: boolean }> => {
    const res = await (await getCampaignService()).unsubscribeByToken(String(data.token ?? ''))
    return { unsubscribed: res.ok }
  }))
