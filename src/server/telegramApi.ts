/* Server functions for the Telegram Mini App (/tg). The bot token (TELEGRAM_BOT_TOKEN) never leaves the server and
 * nothing is stored: a launch is verified per call from Telegram's signed initData, never from initDataUnsafe. */
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader } from '@tanstack/react-start/server'
import { getRepositories } from './db/factory'
import { verifyInitData } from './telegram/initData'
import { miniAppBase } from '../lib/telegram/links'
import type { MiniAppConfig, MiniAppHome, TelegramLaunch } from '../lib/telegram/types'

/** POST: the answer depends on who is asking, so no shared cache may keep it (see cacheSafety.test.ts). It needs no
 * cookie or CSRF token, since it changes nothing and the signed initData is the whole proof; it still refuses
 * calls that the browser marks as coming from another site. */
export const verifyTelegramLaunch = createServerFn({ method: 'POST' })
  .validator((d: { initData: string }) => ({ initData: String((d as { initData?: unknown } | null)?.initData ?? '').slice(0, 9000) }))
  .handler(async ({ data }): Promise<TelegramLaunch> => {
    const site = getRequestHeader('sec-fetch-site')
    if (site && site !== 'same-origin' && site !== 'none') return { ok: false, reason: 'cross-site' }
    const r = verifyInitData(data.initData, process.env.TELEGRAM_BOT_TOKEN, { nowSec: Math.floor(Date.now() / 1000) })
    if (!r.ok) return r
    const u = r.data.user
    return { ok: true, user: u ? { firstName: u.firstName, username: u.username } : null, startParam: r.data.startParam }
  })

export const getMiniAppConfig = createServerFn({ method: 'GET' }).handler(async (): Promise<MiniAppConfig> => ({
  link: miniAppBase(process.env.TELEGRAM_MINIAPP_URL),
}))

/** The home screen's dynasty chips: every dynasty with a line of rulers (three or more), oldest first. Light on
 * purpose (no events, no ruler list), from the same repositories as /kings. Public and the same for everyone. */
export const getMiniAppHome = createServerFn({ method: 'GET' }).handler(async (): Promise<MiniAppHome> => {
  const repo = getRepositories()
  const [ds, rs] = await Promise.all([repo.dynasties.list(), repo.rulers.list()])
  const count = new Map<string, number>()
  for (const r of rs) count.set(r.dynastySlug, (count.get(r.dynastySlug) ?? 0) + 1)
  const dynasties = ds
    .filter((d) => (count.get(d.slug) ?? 0) >= 3)
    .sort((a, b) => a.start - b.start)
    .map((d) => ({ slug: d.slug, name: d.name, start: d.start, end: d.end, accent: d.accent, rulers: count.get(d.slug) ?? 0 }))
  return { dynasties, rulers: rs.length }
})
