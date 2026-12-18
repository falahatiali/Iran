/* HTTP edge of the signed-in reader's account: profile settings, email change, sessions, delete. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, clearSession, facts, guard, signedIn, v } from './http'

export const getSettings = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => ({ settings: await s.settings(await signedIn(s)) })))

export const updateProfile = createServerFn({ method: 'POST' })
  .validator(v<{ displayName?: string; username?: string; bio?: string; avatar?: string; profilePublic?: boolean; showReading?: boolean; showFavorites?: boolean; showLikes?: boolean; journeyOff?: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return { settings: await s.updateProfile(await signedIn(s), data) } }))

export const requestEmailChange = createServerFn({ method: 'POST' })
  .validator(v<{ email: string; password?: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.requestEmailChange(await signedIn(s), data.email, data.password, facts()) }))

export const listSessions = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.listSessions(await signedIn(s))))

export const revokeSession = createServerFn({ method: 'POST' })
  .validator(v<{ id: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.revokeSession(await signedIn(s), data.id) }))

export const deleteAccount = createServerFn({ method: 'POST' })
  .validator(v<{ password?: string; confirm: string }>())
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    await s.deleteAccount(await signedIn(s), data.password, data.confirm)
    clearSession()
    return {}
  }))

export const confirmEmailChange = createServerFn({ method: 'POST' })
  .validator(v<{ token: string }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.confirmEmailChange(data.token) }))

export const listSocialAccounts = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.listSocialAccounts(await signedIn(s))))

export const unlinkSocialAccount = createServerFn({ method: 'POST' })
  .validator(v<{ provider: 'telegram' | 'github' }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.unlinkSocialAccount(await signedIn(s), data.provider) }))
